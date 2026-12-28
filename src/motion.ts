// Movimentos de acabamento. Nada roda com prefers-reduced-motion;
// os efeitos de cursor só rodam em dispositivos com mouse.
import "./motion.css";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!reduced) {
  // Barra de progresso de leitura
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--progress", String(max > 0 ? scrollY / max : 0));
    ticking = false;
  };
  addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  // Contagem do número da faixa de provas, sincronizada com a entrada do hero
  const counter = document.querySelector<HTMLElement>(".trust-experience strong");
  const target = Number(counter?.textContent?.trim());
  if (counter && Number.isFinite(target) && target > 0) {
    counter.setAttribute("aria-label", String(target));
    const start = performance.now() + 800;
    counter.textContent = "0";
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1400));
      counter.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

if (!reduced && finePointer) {
  // Luz que acompanha o cursor
  document
    .querySelectorAll<HTMLElement>(".solution-card, .application-list li, .contact-form-panel")
    .forEach((card) => {
      const light = document.createElement("span");
      light.className = "spotlight";
      light.setAttribute("aria-hidden", "true");
      card.prepend(light);
      card.classList.add("has-spotlight");
      card.addEventListener("pointermove", (event) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    });

  // Inclinação 3D do produto em destaque
  const featured = document.querySelector<HTMLElement>(".product-featured");
  const media = featured?.querySelector<HTMLElement>(".product-media");
  if (featured && media) {
    media.classList.add("product-tilt");
    featured.addEventListener("pointermove", (event) => {
      const box = media.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      media.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
      media.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    });
    featured.addEventListener("pointerleave", () => {
      media.style.setProperty("--ry", "0deg");
      media.style.setProperty("--rx", "0deg");
    });
  }

  // Parallax do topo: o ambiente desliza para um lado e o produto para o outro
  const hero = document.querySelector<HTMLElement>(".hp-main");
  const bg = hero?.querySelector<HTMLElement>(".hp-bg");
  const prod = hero?.querySelector<HTMLElement>(".hp-prod");
  if (hero && bg && prod) {
    const ease = "0.9s cubic-bezier(0.2, 0.7, 0.2, 1)";
    bg.style.transition = `transform ${ease}`;
    prod.style.transition = `margin ${ease}`;
    hero.addEventListener("pointermove", (event) => {
      const x = event.clientX / innerWidth - 0.5;
      const y = event.clientY / innerHeight - 0.5;
      bg.style.transform = `scale(1.07) translate3d(${(x * -12).toFixed(1)}px, ${(y * -8).toFixed(1)}px, 0)`;
      prod.style.margin = `0 0 ${(y * 8).toFixed(1)}px ${(x * 18).toFixed(1)}px`;
    });
    hero.addEventListener("pointerleave", () => {
      bg.style.transform = "";
      prod.style.margin = "";
    });
  }
}
