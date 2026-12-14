// O desenho do pote e o do ícone saem do próprio app: o palco e o celular mostram exatamente a mesma coisa.
import { desenharPote, PoteVivo, LARGURA, ALTURA } from "@app/web/comum/pote.ts";
import { desenhoDoIcone, HUMORES } from "@app/nucleo/humor.ts";
import { INFO } from "@app/web/comum/pilares.ts";
import { PILARES } from "@app/nucleo/regras.ts";
import QRCode from "qrcode";
(window as any).App30 = { desenharPote, PoteVivo, LARGURA, ALTURA, desenhoDoIcone, HUMORES, INFO, PILARES, qr: (t: string) => QRCode.create(t, { errorCorrectionLevel: "Q" }).modules };
