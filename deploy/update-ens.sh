#!/bin/bash

set -euo pipefail
set +x

if [[ -n "${DEBUG:-}" ]]; then
	set -x
fi

if [[ -z "$ENS_DOMAIN" ]]; then
	echo 'Missing ENS_DOMAIN' >&2
	exit 1
fi
if [[ -z "${DEPLOY_DIRECTORY:-}" ]]; then
	echo 'Missing DEPLOY_DIRECTORY' >&2
	exit 1
fi
if [[ -z "${OMNIPIN_PK:-}" ]]; then
	echo 'Missing OMNIPIN_PK' >&2
	exit 1
fi

ENS_GAS_BUFFER="${ENS_GAS_BUFFER:-0}"
if ! [[ "$ENS_GAS_BUFFER" =~ ^[0-9]+$ ]]; then
	echo "ENS_GAS_BUFFER must be a non-negative integer, got '$ENS_GAS_BUFFER'" >&2
	exit 1
fi

RPC_URLS=(
	'https://public.1rpc.io/eth'
	'https://ethereum-rpc.publicnode.com'
	'https://rpc.flashbots.net'
	'https://0xrpc.io/eth'
	'https://eth.drpc.org'
	'https://eth.blockrazor.xyz'
	'https://rpc.mevblocker.io'
)

if [[ -z "${DIRECTORY_CID:-}" ]]; then
	DIRECTORY_CID="$(pnpm omnipin pack --only-hash "$DEPLOY_DIRECTORY")"
fi

run_ens_check() {
	local rpc_url="$1"
	if [[ "${SKIP_HELIOS:-false}" == true ]]; then
		pnpm deploy:ens-content-hash-check check "$ENS_DOMAIN" "$DIRECTORY_CID" --rpc-url "$rpc_url"
	else
		ETHEREUM_MAINNET_EXECUTION_RPC_ENDPOINT="$rpc_url" pnpm helios:wrap pnpm deploy:ens-content-hash-check check "$ENS_DOMAIN" "$DIRECTORY_CID" --rpc-url='$HELIOS_RPC_ENDPOINT'
	fi
}

# Run the content-hash check against the given RPC and echo its output. The
# caller inspects the leading token: `match`, `no-match`, or neither (unverifiable).
ens_check_output() {
	local rpc_url="$1"
	run_ens_check "$rpc_url" || true
}

# Verify that the ENS domain now points at the current CID.
verify_ens_update() {
	local rpc_url
	local saw_no_match=false

	while IFS= read -r rpc_url; do
		echo "Verifying that ${ENS_DOMAIN} now points at ${DIRECTORY_CID} (using RPC: ${rpc_url})..." >&2
		local output
		output="$(ens_check_output "$rpc_url")"

		if [[ "$output" == match* ]]; then
			echo "Verified: ${ENS_DOMAIN} points at ${DIRECTORY_CID}." >&2
			echo "match	${DIRECTORY_CID}"
			return 0
		fi
		if [[ "$output" == no-match* ]]; then
			saw_no_match=true
			echo "Not yet updated: ${ENS_DOMAIN} still points at a different content-hash (via ${rpc_url})." >&2
		else
			echo "Could not verify the ENS content-hash via ${rpc_url}." >&2
		fi
	done < <(echo "${RPC_URLS[@]}" | fmt -1 | shuf)

	if [[ "$saw_no_match" == true ]]; then
		echo "ENS update did not take effect: ${ENS_DOMAIN} still points at a different content-hash." >&2
		return 1
	fi
	echo "Could not verify that ${ENS_DOMAIN} points at ${DIRECTORY_CID} via any RPC." >&2
	return 1
}

# Before writing anything on-chain, check whether the ENS domain already points
# at the current CID.
while IFS= read -r RPC_URL; do
	echo "Checking whether ${ENS_DOMAIN} already points at ${DIRECTORY_CID} (using RPC: ${RPC_URL})..." >&2
	CHECK_OUTPUT="$(ens_check_output "$RPC_URL")"
	if [[ "$CHECK_OUTPUT" == match* ]]; then
		echo "ENS domain ${ENS_DOMAIN} already points at ${DIRECTORY_CID}; nothing to update." >&2
		exit 0
	fi
	if [[ "$CHECK_OUTPUT" == no-match* ]]; then
		echo "ENS domain ${ENS_DOMAIN} points at a different content-hash; updating." >&2
		break
	fi
	echo "Could not verify the ENS content-hash via ${RPC_URL}." >&2
done < <(echo "${RPC_URLS[@]}" | fmt -1 | shuf)

echo "Updating ENS domain name record to CID: ${DIRECTORY_CID}" >&2

# Update the ENS record, then verify that the update took effect on-chain.
while IFS= read -r RPC_URL; do
	echo "Trying RPC URL: ${RPC_URL}..."
	if [[ "${SKIP_HELIOS:-false}" == true ]]; then
		if pnpm omnipin ens --rpc-url "$RPC_URL" --gas-buffer "$ENS_GAS_BUFFER" "$DIRECTORY_CID" "$ENS_DOMAIN"; then
			if verify_ens_update; then
				exit 0
			fi
		fi
	else
		if ETHEREUM_MAINNET_EXECUTION_RPC_ENDPOINT="$RPC_URL" pnpm helios:wrap pnpm omnipin ens --rpc-url='$HELIOS_RPC_ENDPOINT' --gas-buffer="$ENS_GAS_BUFFER" "$DIRECTORY_CID" "$ENS_DOMAIN"; then
			if verify_ens_update; then
				exit 0
			fi
		fi
	fi
done < <(echo "${RPC_URLS[@]}" | fmt -1 | shuf)

echo 'ENS update was attempted but could not be verified on-chain.' >&2
exit 1
