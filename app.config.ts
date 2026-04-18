import 'tsx/cjs';

module.exports = {
  expo: {
    name: 'CrownReader',
    slug: 'crown-reader',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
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
      bundleIdentifier: "net.empko.crownreader",
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      package: 'net.empko.crownreader',
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router', 
      [
        'expo-build-properties', {
          android: { usesCleartextTraffic: true },
        },
      ],
      './plugins/withCoreLibraryDesugaring.ts',
      './plugins/withCleartextTraffic.ts',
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
