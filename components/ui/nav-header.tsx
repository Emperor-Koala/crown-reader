import { Header as RNHeader } from '@react-navigation/elements';
import { NativeStackHeaderProps } from '@react-navigation/native-stack';
import { Platform } from 'react-native';

export default function Header(props: NativeStackHeaderProps) {
  const { options, route, ...p } = props;
  const { title } = options;
  return (
    <RNHeader
      {...props}
      {...options}
      title={title ?? route.name}
      headerStyle={Platform.OS === 'ios' ? { height: 112 } : {}}
      headerTitleContainerStyle={{ paddingLeft: 12 }}
      headerRightContainerStyle={{ paddingRight: 12 }}
    />
  );
}
