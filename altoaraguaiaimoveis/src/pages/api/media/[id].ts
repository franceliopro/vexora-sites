import type { APIRoute } from "astro";
import { serveMedia } from "../../../lib/server/media";

export const GET: APIRoute = ({ params }) => serveMedia(params.id || "");
