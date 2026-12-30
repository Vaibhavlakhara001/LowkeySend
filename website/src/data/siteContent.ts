export const FALLBACK_RELEASE = {
  app: 'LowkeySend',
  packageId: 'com.lowkeysend.lowkeysend',
  version: '1.0.0',
  versionCode: 1,
  minAndroid: 'Android 8.0+',
  abi: 'arm64-v8a',
  apkUrl: '/downloads/LowkeySend-v1.0.0-arm64.apk',
  mirrorUrl: null as string | null,
  apkFilename: 'LowkeySend-v1.0.0-arm64.apk',
  sizeBytes: 25692630,
  sha256: '2E9F6B6DCF4A939D1A6B708E6C8A80C20456952865F89B2F1F05B4A0A4B4162F',
  releasedAt: '2026-12-30',
  mandatory: false,
  isLatest: true,
  changelog: [
    'Original-quality wireless sharing for Photos, Videos, Files, Folders, and Installed Apps (.apk)',
    'Zero-internet LAN / Auto-Hotspot transfer with 1-scan bidirectional QR auto-connect',
    'Turbo 1 MB native parallel streaming engine',
    'Browser Portal (http://<ip>:5331) with 4-digit PIN for PC and iPhone',
    'Offline APK sharing so anyone can receive and install LowkeySend without internet',
    'Direct Open/Install support for received files and APKs',
  ],
};

export const CORE_FEATURES = [
  {
    id: 'original-quality',
    icon: 'Image',
    title: 'Original-Quality Transfers',
    summary: 'Send RAW photos, 4K videos, documents, full folders, and installed APK apps with zero compression or resizing.',
    detail: 'Bytes stream directly between devices without transcoding or cloud re-encoding. Optional SHA-256 verification confirms the received file matches the original.',
  },
  {
    id: 'zero-internet',
    icon: 'WifiOff',
    title: 'Zero Internet Needed',
    summary: 'Works over your existing Wi-Fi router or a private Auto-Hotspot created right inside LowkeySend.',
    detail: 'Transfers stay 100% on your local network. Zero mobile data spent, zero cloud accounts, and zero third-party servers touching your files.',
  },
  {
    id: 'qr-connect',
    icon: 'QrCode',
    title: '1-Scan QR Auto-Connect',
    summary: 'Scan once to pair both Android phones bidirectionally — no typing IP addresses or hunting for Wi-Fi names.',
    detail: 'Includes a dedicated iPhone Wi-Fi join QR mode alongside the instant app-pair QR so anyone nearby connects in seconds.',
  },
  {
    id: 'turbo-speed',
    icon: 'Zap',
    title: 'Turbo 1 MB Streaming',
    summary: 'Native Kotlin parallel streaming with 1 MB buffers built for fast, steady large-file transfers.',
    detail: 'Toggle Turbo Speed in Settings when sending massive video shoots or folders to maximize local Wi-Fi throughput.',
  },
  {
    id: 'browser-portal',
    icon: 'Globe',
    title: 'Browser Portal for PC & iPhone',
    summary: 'No app needed on Windows, Mac, Linux, or iPhone. Open http://<ip>:5331 and enter the 4-digit PIN.',
    detail: 'Drag, upload, or download full-quality files straight from Safari, Chrome, Edge, or Firefox over the same local network.',
  },
  {
    id: 'offline-apk',
    icon: 'Share2',
    title: 'Offline APK Sharing',
    summary: 'Send LowkeySend itself or any installed app (.apk) to another Android device completely offline.',
    detail: 'The built-in /app endpoint streams the APK right over Wi-Fi/Hotspot so friends can install without opening an app store.',
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Open LowkeySend on one device',
    description: 'Connect both devices to the same Wi-Fi network — or tap QR to automatically launch a private Instant Hotspot with no internet required.',
    meta: 'UDP discovery port 5332',
  },
  {
    step: '02',
    title: 'Select files or scan once',
    description: 'Pick photos, videos, documents, folders, or installed APKs. Pair Android devices with a single QR scan, or share your PIN for browser access.',
    meta: '4-digit PIN approval',
  },
  {
    step: '03',
    title: 'Approve & stream directly',
    description: 'The receiver verifies the 4-digit PIN and selects which files to accept. Data streams directly device-to-device using Turbo 1 MB chunks.',
    meta: 'HTTP local port 5331',
  },
  {
    step: '04',
    title: 'Open or install right away',
    description: 'Received files save cleanly to your chosen folder (auto-registered in Gallery if enabled), ready to open or install instantly.',
    meta: 'Optional SHA-256 verify',
  },
] as const;

export const SUPPORTED_PLATFORMS = [
  {
    name: 'Android App',
    status: 'Available Now',
    available: true,
    details: 'Full native experience with Flutter + Kotlin Turbo streaming, Auto-Hotspot, QR pairing, and APK sharing (arm64-v8a, v1.0.0).',
  },
  {
    name: 'Windows / Mac / Linux',
    status: 'Via Browser Portal',
    available: true,
    details: 'No installation needed. Open http://<ip>:5331 in Chrome, Edge, Firefox, or Safari on the same Wi-Fi and enter the 4-digit PIN.',
  },
  {
    name: 'iPhone & iPad',
    status: 'Via Safari Portal',
    available: true,
    details: 'Join the QR hotspot or same Wi-Fi and open the Browser Portal in Safari. Native iOS app is planned for a future release.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    category: 'General',
    question: 'Does LowkeySend require internet or mobile data?',
    answer: 'No. All transfers travel directly over your local Wi-Fi network or a private Auto-Hotspot started by LowkeySend. Nothing is uploaded to the internet or any cloud server.',
  },
  {
    category: 'General',
    question: 'Are my photos and videos compressed?',
    answer: 'Never. LowkeySend streams the exact original bytes of photos, RAW files, 4K videos, documents, folders, and APKs without resizing or stripping metadata.',
  },
  {
    category: 'Privacy',
    question: 'Can anyone nearby send me files without permission?',
    answer: 'No. Every incoming transfer shows a 4-digit verification PIN and file list. You choose exactly which files to accept or decline before any transfer begins.',
  },
  {
    category: 'Compatibility',
    question: 'How do I transfer files to a PC or iPhone?',
    answer: 'Tap the QR button inside LowkeySend to see your local address (http://<ip>:5331) and 4-digit PIN. Open that address in any browser on the same Wi-Fi or hotspot to send and download full-quality files.',
  },
  {
    category: 'Downloads',
    question: 'Why is LowkeySend downloaded as an APK instead of Play Store?',
    answer: 'Distributing directly from our official website keeps LowkeySend completely free, ad-free, and independent of store fees or review delays. Every APK includes a SHA-256 checksum so you can verify authenticity.',
  },
  {
    category: 'Downloads',
    question: 'Is installing the APK safe? Why does Android show a warning?',
    answer: 'Android shows a standard prompt whenever installing an app outside an app store ("Install unknown apps"). Make sure you only download from this official LowkeySend website and optionally verify the SHA-256 checksum listed on the Downloads page.',
  },
  {
    category: 'Updates',
    question: 'How will I get future updates like v1.1?',
    answer: 'The website exposes a live version manifest (/api/version and /version.json). Future versions of LowkeySend will check it when you tap Settings → App Updates → Check, and the latest APK will always be linked on the Downloads page.',
  },
  {
    category: 'Transfers',
    question: 'Where are received files saved on Android?',
    answer: 'By default, files save to /storage/emulated/0/Download/LowkeySend. You can pick a custom folder (including Documents, Movies, or SD card) inside Settings → Save Location.',
  },
  {
    category: 'Transfers',
    question: 'What happens if a file with the same name already exists?',
    answer: 'With Auto-Rename Duplicates enabled in Settings, LowkeySend automatically appends (1), (2), etc. so existing files are never accidentally overwritten.',
  },
] as const;

export const SIDELOAD_STEPS = [
  {
    number: '1',
    title: 'Download the official APK',
    body: 'Tap the Download button above to save LowkeySend-v1.0.0-arm64.apk directly to your Android phone.',
  },
  {
    number: '2',
    title: 'Open the downloaded file',
    body: 'Tap the download notification or open your Files app → Downloads → LowkeySend-v1.0.0-arm64.apk.',
  },
  {
    number: '3',
    title: 'Allow browser install permission',
    body: 'If Android asks, tap Settings → enable "Allow from this source" for your browser or Files app, then press back.',
  },
  {
    number: '4',
    title: 'Tap Install & start sharing',
    body: 'Launch LowkeySend, allow Nearby Wi-Fi / Camera permissions for QR connect, and send your first file offline.',
  },
] as const;
