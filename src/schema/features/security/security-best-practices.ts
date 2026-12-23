import type { WithRef } from '@/schema/reference'
import { Enum } from '@/utils/enum'

/**
 * How the wallet stores the user's private key.
 */
export enum KeyStorageMechanism {
	/**
	 * The key is encrypted with a user-known secret before being stored on disk,
	 * using a standardized key derivation function.
	 */
	ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF = 'ENCRYPTED_WITH_USER_SECRET_STANDARDIZED_KDF',

	/**
	 * The key is encrypted with a user-known secret before being stored on disk,
	 * but the key derivation is nonstandard or ad-hoc.
	 */
	ENCRYPTED_WITH_USER_SECRET_WEAK_KDF = 'ENCRYPTED_WITH_USER_SECRET_WEAK_KDF',

	/**
	 * The key is stored inside a hardware security module or secure enclave
	 * that prevents key extraction by other software.
	 */
	HARDWARE_SECURITY_MODULE = 'HARDWARE_SECURITY_MODULE',

	/**
	 * The key is stored in plaintext, but in OS-sandboxed app storage that
	 * other apps and processes cannot read.
	 */
	OS_SANDBOXED_PLAINTEXT = 'OS_SANDBOXED_PLAINTEXT',

	/**
	 * No private key is stored on the device. The wallet uses passkey-managed
	 * smart contract accounts
	 */
	PASSKEY_MANAGED = 'PASSKEY_MANAGED',

	/**
	 * The key storage mechanism cannot be determined because the wallet's
	 * source code is not publicly available.
	 */
	NOT_VERIFIABLE = 'NOT_VERIFIABLE',
}

/**
 * The entropy source used when generating the wallet's private key.
 */
export enum SecureRngSource {
	/** OS-provided Cryptographically Secure Pseudorandom RNG. */
	OS_CSPRNG = 'OS_CSPRNG',

	/** Dedicated hardware entropy source. */
	HARDWARE_ENTROPY = 'HARDWARE_ENTROPY',

	/** A library-provided RNG whose quality is not independently verified. */
	LIBRARY_RNG = 'LIBRARY_RNG',

	/**
	 * The RNG source cannot be determined because the wallet's source code
	 * is not publicly available.
	 */
	NOT_VERIFIABLE = 'NOT_VERIFIABLE',
}

/**
 * Scope of a Browser Extension URL match pattern grant, expressed in terms
 * relevant to wallet extensions. Ordered from least to most permissive.
 */
export enum HostPermissionScope {
	/** No host permissions declared; the extension does not access web pages. */
	NONE = 'NONE',

	/**
	 * HTTPS origins only — covers all legitimate apps without touching
	 * insecure pages, local files, or WebSocket connections.
	 */
	HTTPS_ONLY = 'HTTPS_ONLY',

	/** HTTP and HTTPS origins — includes insecure web pages in addition to apps. */
	HTTP_AND_HTTPS = 'HTTP_AND_HTTPS',

	/**
	 * All origins including non-web schemes (file://, ws://, wss://, etc.) —
	 * the extension can read and modify local files and raw socket traffic.
	 */
	UNRESTRICTED = 'UNRESTRICTED',
}

/**
 * Security-sensitive Browser Extension permission strings declared in the
 * `permissions` manifest field. Values match the manifest string exactly.
 */
export enum BrowserExtensionPermission {
	/** Access the currently active tab's URL, title, and favicon. */
	ACTIVE_TAB = 'activeTab',

	/** Schedule periodic or one-time callbacks via chrome.alarms. */
	ALARMS = 'alarms',

	/** Read and modify browser bookmarks. */
	BOOKMARKS = 'bookmarks',

	/** Delete browsing data (history, cookies, cache). */
	BROWSING_DATA = 'browsingData',

	/** Read clipboard contents without a user gesture. */
	CLIPBOARD_READ = 'clipboardRead',

	/** Write to the clipboard without a user gesture. */
	CLIPBOARD_WRITE = 'clipboardWrite',

	/** Add items to the browser's right-click context menu. */
	CONTEXT_MENUS = 'contextMenus',

	/** Read and modify cookies for all accessible hosts. */
	COOKIES = 'cookies',

	/** Attach the browser debugger protocol to any tab. */
	DEBUGGER = 'debugger',

	/** Block or redirect network requests via declarativeNetRequest. */
	DECLARATIVE_NET_REQUEST = 'declarativeNetRequest',

	/** Block or redirect requests with host-based access. */
	DECLARATIVE_NET_REQUEST_WITH_HOST_ACCESS = 'declarativeNetRequestWithHostAccess',

	/** Capture the desktop, a window, or a tab as a media stream. */
	DESKTOP_CAPTURE = 'desktopCapture',

	/** Load website favicons from the browser's favicon cache via `_favicon/` URLs. */
	FAVICON = 'favicon',

	/** Access the device's geographic location. */
	GEOLOCATION = 'geolocation',

	/** Read the full browsing history. */
	HISTORY = 'history',

	/** Send and receive push messages via Google Cloud Messaging (legacy). */
	GCM = 'gcm',

	/** Access the user's Google Account identity (no email). */
	IDENTITY = 'identity',

	/** Access the user's Google Account email address. */
	IDENTITY_EMAIL = 'identity.email',

	/** Detect when the system becomes idle, locked, or active again via chrome.idle. */
	IDLE = 'idle',

	/** List, enable, disable, or uninstall other extensions. */
	MANAGEMENT = 'management',

	/** Send and receive messages from a native OS application. */
	NATIVE_MESSAGING = 'nativeMessaging',

	/** Show browser notifications to the user. */
	NOTIFICATIONS = 'notifications',

	/** Create offscreen documents for background DOM/audio/canvas operations. */
	OFFSCREEN = 'offscreen',

	/** Save a tab's full page as MHTML. */
	PAGE_CAPTURE = 'pageCapture',

	/** Read and modify browser privacy settings. */
	PRIVACY = 'privacy',

	/** Monitor and control the browser's network proxy settings. */
	PROXY = 'proxy',

	/** Inject scripts and CSS into pages programmatically. */
	SCRIPTING = 'scripting',

	/** Display content in the browser's side panel. */
	SIDE_PANEL = 'sidePanel',

	/** Persist key-value data in chrome.storage (local, sync, session). */
	STORAGE = 'storage',

	/** Query CPU processor information. */
	SYSTEM_CPU = 'system.cpu',

	/** Read and set the system's display configuration. */
	SYSTEM_DISPLAY = 'system.display',

	/** Read the URLs, titles, and favicons of all open tabs. */
	TABS = 'tabs',

	/** Remove the per-extension storage quota for local storage. */
	UNLIMITED_STORAGE = 'unlimitedStorage',

	/** Register user-supplied scripts that run in web pages. */
	USER_SCRIPTS = 'userScripts',

	/** Intercept WebAuthn requests on behalf of the extension. */
	WEB_AUTHENTICATION_PROXY = 'webAuthenticationProxy',

	/** Observe all navigation events across tabs. */
	WEB_NAVIGATION = 'webNavigation',

	/** Observe (and with blocking, modify) all HTTP/S requests. */
	WEB_REQUEST = 'webRequest',

	/** Block or modify HTTP/S requests synchronously. */
	WEB_REQUEST_BLOCKING = 'webRequestBlocking',

	/** Not defined by Chrome, which exposes the chrome.windows API to all extensions; declaring it has no effect. */
	WINDOWS = 'windows',
}

/**
 * Scope of web origins that can load resources from the extension via
 * `web_accessible_resources`.
 */
export enum WebAccessibleResourcesScope {
	/**
	 * `web_accessible_resources` is absent; no extension resource is
	 * reachable from any web page. Most secure default.
	 */
	NONE = 'NONE',

	/** Only a fixed list of HTTPS origins may load extension resources. */
	SPECIFIC_ORIGINS = 'SPECIFIC_ORIGINS',

	/** Any HTTPS origin may load extension resources. */
	HTTPS_ONLY = 'HTTPS_ONLY',

	/** Any HTTP or HTTPS origin may load extension resources. */
	HTTP_AND_HTTPS = 'HTTP_AND_HTTPS',

	/** Any origin, including non-web schemes, may load extension resources. */
	UNRESTRICTED = 'UNRESTRICTED',
}

/**
 * Scope of extension IDs permitted to open a message channel to the wallet
 * via `externally_connectable`. Ordered from least to most permissive.
 */
export enum ExternalExtensionIdScope {
	/** No `ids` field listed; no other extension may connect. */
	NONE = 'NONE',

	/** Only specific extension IDs may connect. */
	SPECIFIC = 'SPECIFIC',

	/** Any installed extension may connect (`"ids": ["*"]`). */
	ANY = 'ANY',
}

/**
 * Security-relevant fields from the Browser Extension Manifest.
 * Values should be extracted directly from the published manifest.json.
 */
export interface BrowserExtensionManifest {
	/**
	 * Scope of host permissions granted at install time, controlling which
	 * pages the background service worker may programmatically access.
	 * Maps to the `host_permissions` manifest field.
	 */
	hostPermissions: HostPermissionScope

	/**
	 * Scope of pages the wallet's content scripts are injected into on every
	 * page load, controlling what the wallet can silently read and modify.
	 * Maps to the broadest `matches` entry across all `content_scripts`.
	 */
	contentScripts: HostPermissionScope

	/**
	 * Which external web pages and other extensions may open a direct message
	 * channel to the wallet (e.g. to send RPC requests).
	 * Maps to the `externally_connectable` manifest field.
	 * Set to 'NOT_DECLARED' if the field is absent from the manifest, meaning
	 * no web page may connect. Browsers still let any installed extension
	 * connect in that case.
	 */
	externallyConnectable:
		| {
				/** Which other installed extensions may connect. */
				extensionIds: ExternalExtensionIdScope
				/** Which web page origins may send messages directly to the wallet. */
				pageMatches: HostPermissionScope
		  }
		| 'NOT_DECLARED'

	/**
	 * Security-sensitive Browser API permissions declared in the `permissions`
	 * manifest field, granted to the extension at install time.
	 */
	permissions: BrowserExtensionPermission[]

	/**
	 * Broadest scope of web origins that may load resources from this
	 * extension.
	 * Maps to the broadest `matches` entry across all `web_accessible_resources`
	 * items.
	 */
	webAccessibleResources: WebAccessibleResourcesScope
}

/**
 * Android permissions declared via `<uses-permission>` in AndroidManifest.xml.
 * Enum values match the android:name attribute string exactly.
 *
 * All permissions seen in any wallet manifest must be listed here, including
 * non-security-relevant ones — the manifest collector throws on unknown values
 * that `isIgnoredAndroidPermission` does not match.
 */
export enum AndroidPermission {
	/** Required for any network communication. */
	INTERNET = 'android.permission.INTERNET',

	/** Check network connectivity state before making requests. */
	ACCESS_NETWORK_STATE = 'android.permission.ACCESS_NETWORK_STATE',

	/** Draw overlays on top of other apps — significant phishing risk. */
	SYSTEM_ALERT_WINDOW = 'android.permission.SYSTEM_ALERT_WINDOW',

	/** Camera access, typically for QR code scanning. */
	CAMERA = 'android.permission.CAMERA',

	/** Microphone access. */
	RECORD_AUDIO = 'android.permission.RECORD_AUDIO',

	/** Modify global audio settings. */
	MODIFY_AUDIO_SETTINGS = 'android.permission.MODIFY_AUDIO_SETTINGS',

	/** Control device vibration. */
	VIBRATE = 'android.permission.VIBRATE',

	/** Bluetooth (Android < 12). */
	BLUETOOTH = 'android.permission.BLUETOOTH',

	/** Bluetooth administration (Android < 12). */
	BLUETOOTH_ADMIN = 'android.permission.BLUETOOTH_ADMIN',

	/** Initiate connections to paired Bluetooth devices (Android 12+). */
	BLUETOOTH_CONNECT = 'android.permission.BLUETOOTH_CONNECT',

	/** Discover and pair Bluetooth devices (Android 12+). */
	BLUETOOTH_SCAN = 'android.permission.BLUETOOTH_SCAN',

	/** Precise location, required for BLE scanning on Android < 12. */
	ACCESS_FINE_LOCATION = 'android.permission.ACCESS_FINE_LOCATION',

	/** Post notifications to the user (Android 13+). */
	POST_NOTIFICATIONS = 'android.permission.POST_NOTIFICATIONS',

	/** Display a full-screen intent, e.g. for incoming-call-style alerts. */
	USE_FULL_SCREEN_INTENT = 'android.permission.USE_FULL_SCREEN_INTENT',

	/** Read files from shared external storage (legacy, pre-scoped-storage). */
	READ_EXTERNAL_STORAGE = 'android.permission.READ_EXTERNAL_STORAGE',

	/** Write files to shared external storage (legacy, pre-scoped-storage). */
	WRITE_EXTERNAL_STORAGE = 'android.permission.WRITE_EXTERNAL_STORAGE',

	/** Be notified when the user screenshots the app (Android 14+). */
	DETECT_SCREEN_CAPTURE = 'android.permission.DETECT_SCREEN_CAPTURE',

	/** Authenticate with biometric hardware (fingerprint, face, etc.). */
	USE_BIOMETRIC = 'android.permission.USE_BIOMETRIC',

	/** Legacy fingerprint authentication (superseded by USE_BIOMETRIC). */
	USE_FINGERPRINT = 'android.permission.USE_FINGERPRINT',

	/** Read images from shared media storage (scoped storage, Android 13+). */
	READ_MEDIA_IMAGES = 'android.permission.READ_MEDIA_IMAGES',

	/** Run a foreground service, shown to the user as a persistent notification. */
	FOREGROUND_SERVICE = 'android.permission.FOREGROUND_SERVICE',

	/** Run a foreground service of the data sync type (Android 14+). */
	FOREGROUND_SERVICE_DATA_SYNC = 'android.permission.FOREGROUND_SERVICE_DATA_SYNC',

	/** Keep the processor awake while background work finishes. */
	WAKE_LOCK = 'android.permission.WAKE_LOCK',

	/** Receive the broadcast sent when the device finishes booting. */
	RECEIVE_BOOT_COMPLETED = 'android.permission.RECEIVE_BOOT_COMPLETED',

	/** Access the Google advertising ID — used for ad attribution/tracking. */
	AD_ID = 'com.google.android.gms.permission.AD_ID',
}

export const androidPermissions = new Enum<AndroidPermission>({
	[AndroidPermission.INTERNET]: true,
	[AndroidPermission.ACCESS_NETWORK_STATE]: true,
	[AndroidPermission.SYSTEM_ALERT_WINDOW]: true,
	[AndroidPermission.CAMERA]: true,
	[AndroidPermission.RECORD_AUDIO]: true,
	[AndroidPermission.MODIFY_AUDIO_SETTINGS]: true,
	[AndroidPermission.VIBRATE]: true,
	[AndroidPermission.BLUETOOTH]: true,
	[AndroidPermission.BLUETOOTH_ADMIN]: true,
	[AndroidPermission.BLUETOOTH_CONNECT]: true,
	[AndroidPermission.BLUETOOTH_SCAN]: true,
	[AndroidPermission.ACCESS_FINE_LOCATION]: true,
	[AndroidPermission.POST_NOTIFICATIONS]: true,
	[AndroidPermission.USE_FULL_SCREEN_INTENT]: true,
	[AndroidPermission.READ_EXTERNAL_STORAGE]: true,
	[AndroidPermission.WRITE_EXTERNAL_STORAGE]: true,
	[AndroidPermission.DETECT_SCREEN_CAPTURE]: true,
	[AndroidPermission.USE_BIOMETRIC]: true,
	[AndroidPermission.USE_FINGERPRINT]: true,
	[AndroidPermission.READ_MEDIA_IMAGES]: true,
	[AndroidPermission.FOREGROUND_SERVICE]: true,
	[AndroidPermission.FOREGROUND_SERVICE_DATA_SYNC]: true,
	[AndroidPermission.WAKE_LOCK]: true,
	[AndroidPermission.RECEIVE_BOOT_COMPLETED]: true,
	[AndroidPermission.AD_ID]: true,
})

/**
 * Matches `<applicationId>.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, the
 * app-private permission that AndroidX Core declares in every app that uses it
 * to protect its own dynamically registered broadcast receivers.
 */
const dynamicReceiverPermission =
	/^[A-Za-z]\w*(?:\.[A-Za-z]\w*)+\.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION$/

/**
 * Whether a `<uses-permission>` name is left out of `AndroidPermission`.
 * These names differ per app and are not security-relevant.
 */
export function isIgnoredAndroidPermission(name: string): boolean {
	return dynamicReceiverPermission.test(name)
}

/**
 * iOS usage description keys declared in Info.plist (NS*UsageDescription).
 * Enum values match the plist key string exactly.
 *
 * All keys seen in any wallet plist must be listed here, including
 * non-security-relevant ones — the manifest collector throws on unknown values.
 */
export enum IosUsageDescription {
	/** Bluetooth access at all times. */
	BLUETOOTH_ALWAYS = 'NSBluetoothAlwaysUsageDescription',

	/** Bluetooth peripheral access (legacy, pre-iOS 13). */
	BLUETOOTH_PERIPHERAL = 'NSBluetoothPeripheralUsageDescription',

	/** Camera access, typically for QR code scanning. */
	CAMERA = 'NSCameraUsageDescription',

	/** Face ID biometric authentication. */
	FACE_ID = 'NSFaceIDUsageDescription',

	/** Location access while the app is in use, required for BLE on iOS. */
	LOCATION_WHEN_IN_USE = 'NSLocationWhenInUseUsageDescription',

	/** Location access at all times, including while in use. */
	LOCATION_ALWAYS_AND_WHEN_IN_USE = 'NSLocationAlwaysAndWhenInUseUsageDescription',

	/** Microphone access. */
	MICROPHONE = 'NSMicrophoneUsageDescription',

	/** Save images to the photo library. */
	PHOTO_LIBRARY_ADD = 'NSPhotoLibraryAddUsageDescription',

	/** Read images from the photo library. */
	PHOTO_LIBRARY = 'NSPhotoLibraryUsageDescription',

	/** Prompt string for user notifications. */
	USER_NOTIFICATIONS = 'NSUserNotificationsUsageDescription',
}

export const iosUsageDescriptions = new Enum<IosUsageDescription>({
	[IosUsageDescription.BLUETOOTH_ALWAYS]: true,
	[IosUsageDescription.BLUETOOTH_PERIPHERAL]: true,
	[IosUsageDescription.CAMERA]: true,
	[IosUsageDescription.FACE_ID]: true,
	[IosUsageDescription.LOCATION_WHEN_IN_USE]: true,
	[IosUsageDescription.LOCATION_ALWAYS_AND_WHEN_IN_USE]: true,
	[IosUsageDescription.MICROPHONE]: true,
	[IosUsageDescription.PHOTO_LIBRARY_ADD]: true,
	[IosUsageDescription.PHOTO_LIBRARY]: true,
	[IosUsageDescription.USER_NOTIFICATIONS]: true,
})

/**
 * Security-relevant fields from a mobile app's platform manifest.
 * Values should be derived directly from the published app manifest.
 * Not available for apps without a public source repository.
 */
export interface MobileAppManifest {
	/**
	 * Permissions declared in AndroidManifest.xml via `<uses-permission>`.
	 * Set to 'NOT_AN_ANDROID_APP' if the wallet has no Android variant.
	 */
	android:
		| {
				usesPermissions: AndroidPermission[]
		  }
		| 'NOT_AN_ANDROID_APP'

	/**
	 * Usage description keys declared in Info.plist (NS*UsageDescription).
	 * Set to 'NOT_AN_IOS_APP' if the wallet has no iOS variant.
	 */
	ios:
		| {
				usageDescriptions: IosUsageDescription[]
		  }
		| 'NOT_AN_IOS_APP'
}

/**
 * Security best-practices fields.
 */
export interface SecurityBestPracticesBase {
	/** How the wallet stores the user's private key. */
	keyStorageMechanism: KeyStorageMechanism

	/** The entropy source used during key generation. */
	secureRng: SecureRngSource
}

/**
 * Security best-practices for the browser extension variant.
 */
export interface BrowserSecurityBestPractices extends SecurityBestPracticesBase {
	browserExtensionHardening: BrowserExtensionManifest
}

/**
 * Security best-practices for the mobile app variant.
 */
export interface MobileSecurityBestPractices extends SecurityBestPracticesBase {
	mobileAppHardening: MobileAppManifest
}

/**
 * Security best-practices data for a wallet, broken down by variant.
 */
export interface SecurityBestPracticesData {
	/**
	 * Browser extension variant. Set to 'NOT_A_BROWSER_EXTENSION' if absent.
	 * Set to 'SOURCE_NOT_AVAILABLE' if the wallet is closed-source and no data
	 * can be obtained at all.
	 *
	 * For closed-source wallets whose browser extension manifest is publicly
	 * available (e.g. via the Chrome Web Store), fill in actual
	 * manifest data and setting keyStorageMechanism / secureRng to
	 * KeyStorageMechanism.NOT_VERIFIABLE / SecureRngSource.NOT_VERIFIABLE
	 */
	browser:
		WithRef<BrowserSecurityBestPractices> | 'NOT_A_BROWSER_EXTENSION' | 'SOURCE_NOT_AVAILABLE'

	/**
	 * Mobile app variant. Set to 'NOT_A_MOBILE_APP' if absent.
	 * Set to 'SOURCE_NOT_AVAILABLE' if the wallet is closed-source and security
	 * properties cannot be independently verified.
	 */
	mobile: WithRef<MobileSecurityBestPractices> | 'NOT_A_MOBILE_APP' | 'SOURCE_NOT_AVAILABLE'

	/**
	 * Desktop app variant. Set to 'NOT_A_DESKTOP_APP' if absent.
	 * Set to 'SOURCE_NOT_AVAILABLE' if the wallet is closed-source and security
	 * properties cannot be independently verified.
	 */
	desktop: WithRef<SecurityBestPracticesBase> | 'NOT_A_DESKTOP_APP' | 'SOURCE_NOT_AVAILABLE'
}
