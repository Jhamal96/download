import { Redirect } from 'expo-router';

/* An old or mistyped link opens Home instead of an error. */
export default function NotFound() {
  return <Redirect href="/" />;
}
