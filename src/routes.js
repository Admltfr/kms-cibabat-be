import authRoutes from "./domains/auth/auth.routes.js";
import desaRoutes from "./domains/desa/desa.routes.js";
import perangkatDesaRoutes from "./domains/perangkat-desa/perangkat-desa.routes.js";
import posyanduRoutes from "./domains/posyandu/posyandu.routes.js";
import orangTuaRoutes from "./domains/orang-tua/orang-tua.routes.js";
import artikelRoutes from "./domains/artikel/artikel.routes.js";
import postRoutes from "./domains/post/post.routes.js";
import commentRoutes from "./domains/comment/comment.routes.js";
import reminderRoutes from "./domains/reminder/reminder.routes.js";
import kategoriRoutes from "./domains/kategori/kategori.routes.js";
import generalRoutes from "./domains/general/general.routes.js";

const routes = [
  { path: "/auth", route: authRoutes },
  { path: "/desa", route: desaRoutes },
  { path: "/perangkat-desa", route: perangkatDesaRoutes },
  { path: "/posyandu", route: posyanduRoutes },
  { path: "/orang-tua", route: orangTuaRoutes },
  { path: "/artikel", route: artikelRoutes },
  { path: "/post", route: postRoutes },
  { path: "/comment", route: commentRoutes },
  { path: "/reminder", route: reminderRoutes },
  { path: "/kategori", route: kategoriRoutes },
  { path: "", route: generalRoutes },
];

export default routes;
