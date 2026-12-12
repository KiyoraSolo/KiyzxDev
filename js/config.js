export const CONFIG = {
  owner: { name: "Kiyzx", handle: "KiyzxDev" },
  friends: ["Yudd", "Xryo"],
  firebase: {
    apiKey: "AIzaSyB12OdNSU7xcuu6ghfD5l90R66uSUbcq9k",
    authDomain: "kiyoraprojection.firebaseapp.com",
    databaseURL: "https://kiyoraprojection-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "kiyoraprojection",
    storageBucket: "kiyoraprojection.firebasestorage.app",
    messagingSenderId: "390474204683",
    appId: "1:390474204683:web:597a9fb66a2c23dd17a90e"
  },
  // Langsung ke API publik (CORS *). Proxy /api/music tetap ada sebagai cadangan di Vercel.
  music: {
    base: "https://api.kiyzx.web.id/api/music",
    proxy: "/api/music",
    country: "ID",
    searchParam: "q",
    idParam: "id"
  },
  // Alight Motion — key hanya di server (api/am). Jangan taruh key di sini.
  alight: {
    proxy: "/api/am",
    limitPerIp: 5,
    limitHours: 24
  }
};
