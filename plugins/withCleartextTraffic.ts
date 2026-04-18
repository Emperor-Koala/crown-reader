import { AndroidConfig, ConfigPlugin, withAndroidManifest } from '@expo/config-plugins';
import { Paths } from '@expo/config-plugins/build/android';
import path from 'path';
import fs from 'fs';

const fsPromises = fs.promises;
const { getMainApplicationOrThrow } = AndroidConfig.Manifest;

// The usage of this plugin is needed for the Metro bundler to work with the dev-client starting from Android's SDK 24
// as clear text traffic is disabled starting from SDK 24. This is a security setting and very important, so it is only
// disabled for dev-client builds. See eas.json for the configuration.
const withCleartextTraffic: ConfigPlugin<boolean> = (config) => {
    return withAndroidManifest(config, async (config) => {
        const modResults = config.modResults;

        // Copy the network_security_config.xml file to the build's resources folder
        const srcFilePath = path.join(__dirname, 'network_security_config.xml');
        const resFilePath = path.join(
            await Paths.getResourceFolderAsync(config.modRequest.projectRoot),
            'xml',
            'network_security_config.xml'
        );

        // console.log({srcFilePath, resFilePath});

        const resDir = path.resolve(resFilePath, '..');
        if (!fs.existsSync(resDir)) {
            await fsPromises.mkdir(resDir);
        }

        await fsPromises.copyFile(srcFilePath, resFilePath);
        const mainApplication = getMainApplicationOrThrow(modResults);

        // update the AndroidManifest with the network_security_config.xml file & usesCleartextTraffic attribute
        const androidManifest = modResults.manifest;
        androidManifest.$ = {
            ...androidManifest.$,
            'xmlns:tools': 'http://schemas.android.com/tools',
        };

        mainApplication.$['tools:replace'] =
            'android:usesCleartextTraffic, android:networkSecurityConfig';
        mainApplication.$['android:usesCleartextTraffic'] = 'true';
        mainApplication.$['android:networkSecurityConfig'] = '@xml/network_security_config';
        config.modResults = modResults;
            
        return config;
    });
};

export default withCleartextTraffic;
