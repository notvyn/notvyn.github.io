/* A project page: tap the sleeve and its record slides out and spins, tap again and it goes back */
import { $, buzz } from "./dom";
import { play } from "./sound";

const record = $(".record");
record.addEventListener("click", () => { record.classList.toggle("spin"); play("record"); buzz(); });
