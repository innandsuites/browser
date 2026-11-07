const PALABRAS_CLAVE = ["segundo remate", "tercer remate", "primer remate", "JUZGADO DE COBRO DE HEREDIA", "JUZGADO ESPECIALIZADO DE COBRO DEL II CIRCUITO JUDICIAL DE SAN JOSÉ",
"JUZGADO DE COBRO DE GRECIA", "JUZGADO PRIMERO ESPECIALIZADO DE COBRO DEL I CIRCUITO JUDICIAL DE SAN JOSÉ",
"JUZGADO DE COBRO DEL I CIRCUITO JUDICIAL DE ALAJUELA", "JUZGADO SEGUNDO ESPECIALIZADO DE COBRO DEL I CIRCUITO JUDICIAL DE SAN JOSÉ",
"JUZGADO TERCERO ESPECIALIZADO DE COBRO DEL I CIRCUITO JUDICIAL DE SAN JOSÉ", "JUZGADO DE COBRO DE PUNTARENAS",
"JUZGADO DE COBRO DE POCOCI"];

function resaltarTexto(nodoBase = document.body) {
  if (!PALABRAS_CLAVE.length || !nodoBase) return;

  const palabrasOrdenadas = [...PALABRAS_CLAVE].sort((a, b) => b.length - a.length);
  const patron = palabrasOrdenadas.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${patron})`, 'gi');

  const walker = document.createTreeWalker(
    nodoBase,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        const tag = node.parentNode?.tagName?.toLowerCase();
        if (['script', 'style', 'textarea', 'input', 'noscript'].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        return regex.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    }
  );

  const nodos = [];
  while (walker.nextNode()) {
    nodos.push(walker.currentNode);
  }

  nodos.forEach((nodo) => {
    const parent = nodo.parentNode;
    if (!parent || parent.classList?.contains('mi-resaltado') || parent.closest('mark.mi-resaltado')) return;

    const fragment = document.createDocumentFragment();
    let lastIdx = 0;
    regex.lastIndex = 0;

    let match;
    const text = nodo.nodeValue;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        fragment.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }

      const mark = document.createElement('mark');
      mark.className = 'mi-resaltado';
      mark.textContent = match[0];
      fragment.appendChild(mark);

      lastIdx = regex.lastIndex;
    }

    if (lastIdx < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(lastIdx)));
    }

    parent.replaceChild(fragment, nodo);
  });
}

// 1. Ejecución inicial
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  resaltarTexto();
} else {
  document.addEventListener('DOMContentLoaded', () => resaltarTexto());
}

// 2. Observer para detectar contenido dinámico (AJAX / SPAs)
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        resaltarTexto(node);
      } else if (node.nodeType === Node.TEXT_NODE) {
        resaltarTexto(node.parentNode);
      }
    });
  });
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});