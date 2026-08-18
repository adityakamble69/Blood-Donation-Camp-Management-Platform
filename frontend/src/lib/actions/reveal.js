// design.md: "Reveal-on-scroll ... already implemented in the landing page
// mockup, reuse the same IntersectionObserver pattern for other pages."
// Usage: <div use:reveal={{ delay: 150 }}>
export function reveal(node, { delay = 0 } = {}) {
  node.style.transitionDelay = `${delay}ms`;
  node.classList.add(
    'opacity-0',
    'translate-y-6',
    'transition-all',
    'duration-700',
    'ease-out',
    'will-change-transform'
  );

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          node.classList.remove('opacity-0', 'translate-y-6');
          io.disconnect();
        }
      });
    },
    { threshold: 0.15 }
  );
  io.observe(node);

  return {
    destroy() {
      io.disconnect();
    },
  };
}
