// Android build. 10.0.2.2 is how the Android emulator reaches the computer it runs on.
// For a real phone on the same Wi-Fi, replace it with the computer's IP (run `ipconfig`),
// e.g. http://192.168.1.20:8080
export const environment = {
  production: true,
  apiUrl: 'http://10.0.2.2:8080/api',
  backendUrl: 'http://10.0.2.2:8080',
};
