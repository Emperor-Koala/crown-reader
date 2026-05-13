import 'tsx/cjs';

module.exports = {
  expo: {
    name: 'CrownReader',
    slug: 'crown-reader',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/play-store-icon.png',
    scheme: 'crown-reader',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/images/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'net.empko.crownreader',
      infoPlist: {
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: true,
        },
        LSSupportsOpeningDocumentsInPlace: true,
      },
      config: {
        usesNonExemptEncryption: false,
      },
      icon: {
        dark: './assets/images/ios-dark.png',
        light: './assets/images/ios-light.png',
        tinted: './assets/images/ios-tinted.png',
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      package: 'net.empko.crownreader',
    },
    plugins: [
      'expo-router',
      [
        'expo-build-properties',
        {
          android: { usesCleartextTraffic: true },
        },
      ],
      './plugins/withCoreLibraryDesugaring.ts',
      './plugins/withCleartextTraffic.ts',
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon-light.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#ffffff',
          dark: {
            image: './assets/images/splash-icon-dark.png',
            backgroundColor: '#343434',
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: 'baec0dae-29c4-4c7f-9359-764f785caafe',
      },
    },
  },
};
