const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      primaryNav.classList.remove("is-open");
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

document.documentElement.classList.add("js-enabled");

const heroArt = document.querySelector(".hero-art");
const heroCanvas = document.querySelector("#hero-canvas");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroArt && heroCanvas) {
  import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js")
    .then((THREE) => {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: heroCanvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch (error) {
        console.warn("Three.js could not start WebGL; keeping the static hero artwork.", error);
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      camera.position.z = 5.2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);

      scene.add(new THREE.AmbientLight(0xfff1dc, 1.65));
      const keyLight = new THREE.DirectionalLight(0xffe6cf, 3.2);
      keyLight.position.set(-3, 4, 5);
      scene.add(keyLight);
      const coralLight = new THREE.PointLight(0xe66c52, 18, 8);
      coralLight.position.set(2, 1.5, 2.5);
      scene.add(coralLight);
      const blueLight = new THREE.PointLight(0x91c5df, 15, 8);
      blueLight.position.set(-2, -1.5, 2);
      scene.add(blueLight);

      const sculpture = new THREE.Group();
      sculpture.scale.setScalar(0.72);
      sculpture.position.y = 0.12;
      scene.add(sculpture);

      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.78, 0.24, 180, 20, 2, 3),
        new THREE.MeshPhysicalMaterial({
          color: 0xd98268,
          metalness: 0.3,
          roughness: 0.24,
          clearcoat: 0.85,
          clearcoatRoughness: 0.18,
          emissive: 0x40130c,
          emissiveIntensity: 0.16,
        }),
      );
      sculpture.add(knot);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.33, 0.012, 8, 120),
        new THREE.MeshStandardMaterial({
          color: 0xa9c5d5,
          metalness: 0.35,
          roughness: 0.32,
          transparent: true,
          opacity: 0.78,
        }),
      );
      orbit.rotation.set(0.82, 0.48, -0.3);
      sculpture.add(orbit);

      const innerOrbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.04, 0.008, 6, 96),
        new THREE.MeshBasicMaterial({ color: 0xf0c491, transparent: true, opacity: 0.48 }),
      );
      innerOrbit.rotation.set(-0.74, 0.2, 0.9);
      sculpture.add(innerOrbit);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 24, 16),
        new THREE.MeshStandardMaterial({
          color: 0xf0c491,
          emissive: 0x9b472c,
          emissiveIntensity: 0.65,
          roughness: 0.26,
        }),
      );
      bead.position.set(0, 1.33, 0);
      sculpture.add(bead);

      const pointerTarget = { x: 0, y: 0 };
      const pointerCurrent = { x: 0, y: 0 };
      const canInteract = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      let isVisible = !("IntersectionObserver" in window);
      let animationFrame = 0;
      let elapsed = 0;
      let lastFrame = 0;
      let isDisposed = false;

      function resizeScene() {
        const { width, height } = heroArt.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = width < 360 ? 5.7 : 5.2;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      }

      function renderFrame(timestamp) {
        animationFrame = 0;
        if (isDisposed || document.hidden || !isVisible || motionPreference.matches) return;

        const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0;
        lastFrame = timestamp;
        elapsed += delta;
        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;

        sculpture.rotation.y = elapsed * 0.22 + pointerCurrent.x * 0.28;
        sculpture.rotation.x = Math.sin(elapsed * 0.26) * 0.09 + pointerCurrent.y * 0.2;
        sculpture.rotation.z = Math.sin(elapsed * 0.18) * 0.06;
        sculpture.position.y = 0.12 + Math.sin(elapsed * 0.65) * 0.045;
        renderer.render(scene, camera);
        animationFrame = window.requestAnimationFrame(renderFrame);
      }

      function updateAnimation() {
        if (isDisposed || document.hidden || !isVisible || motionPreference.matches) {
          if (animationFrame) window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
          lastFrame = 0;
          if (motionPreference.matches && !isDisposed) {
            sculpture.rotation.set(0, 0, 0);
            sculpture.position.y = 0.12;
            renderer.render(scene, camera);
          }
          return;
        }
        if (!animationFrame) animationFrame = window.requestAnimationFrame(renderFrame);
      }

      function handlePointerMove(event) {
        if (!canInteract || motionPreference.matches) return;
        const bounds = heroArt.getBoundingClientRect();
        pointerTarget.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        pointerTarget.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      }

      function resetPointer() {
        pointerTarget.x = 0;
        pointerTarget.y = 0;
      }

      function handleContextLost(event) {
        event.preventDefault();
        isDisposed = true;
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        heroArt.classList.remove("has-3d");
      }

      resizeScene();
      heroArt.classList.add("has-3d");
      window.addEventListener("resize", resizeScene);
      heroArt.addEventListener("pointermove", handlePointerMove);
      heroArt.addEventListener("pointerleave", resetPointer);
      heroCanvas.addEventListener("webglcontextlost", handleContextLost);
      document.addEventListener("visibilitychange", updateAnimation);
      motionPreference.addEventListener("change", updateAnimation);

      if ("ResizeObserver" in window) {
        const resizeObserver = new ResizeObserver(resizeScene);
        resizeObserver.observe(heroArt);
      }

      if ("IntersectionObserver" in window) {
        const visibilityObserver = new IntersectionObserver(([entry]) => {
          isVisible = entry.isIntersecting;
          updateAnimation();
        });
        visibilityObserver.observe(heroArt);
      }
      updateAnimation();
    })
    .catch((error) => {
      console.warn("Three.js could not load; keeping the static hero artwork.", error);
    });
}
