import type { NavigatorScreenParams } from '@react-navigation/native';

export type HomeTabParamList = {
  Quejas: undefined;
  Responses: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  HomeTabs: NavigatorScreenParams<HomeTabParamList> | undefined;
};
