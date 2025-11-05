// Sistema de Votación para Universidad Pública

// Configuración de videos de YouTube para cada opción
const videoLinks = {
  comunidad: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  esfuerzo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  acceso: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  futuro: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  diversidad: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  igualdad: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
};

// Inicializar votos desde localStorage
function getVotes() {
  const votes = localStorage.getItem('universidadVotos');
  if (votes) {
    return JSON.parse(votes);
  }
  return {
    comunidad: 0,
    esfuerzo: 0,
    acceso: 0,
    futuro: 0,
    diversidad: 0,
    igualdad: 0
  };
}

// Guardar votos en localStorage
function saveVotes(votes) {
  localStorage.setItem('universidadVotos', JSON.stringify(votes));
}

// Actualizar visualización del contador de votos
function updateVoteDisplay() {
  const votes = getVotes();
  const total = Object.values(votes).reduce((sum, count) => sum + count, 0);
  
  // Actualizar total
  document.getElementById('total-votes').textContent = total;
  
  // Actualizar cada barra de progreso
  Object.keys(votes).forEach(key => {
    const count = votes[key];
    const percentage = total > 0 ? (count / total * 100).toFixed(1) : 0;
    
    // Actualizar contador
    document.getElementById(`count-${key}`).textContent = count;
    
    // Actualizar barra de progreso
    const progressBar = document.getElementById(`progress-${key}`);
    progressBar.style.width = `${percentage}%`;
    progressBar.textContent = percentage > 5 ? `${percentage}%` : '';
  });
}

// Registrar un voto
function registerVote(option) {
  const votes = getVotes();
  votes[option]++;
  saveVotes(votes);
  updateVoteDisplay();
}

// Mostrar mensaje de confirmación
function showMessage(elementId, message, type = 'success') {
  const messageEl = document.getElementById(elementId);
  messageEl.textContent = message;
  messageEl.className = `${type === 'success' ? 'vote-message' : 'form-message'} show ${type}`;
  
  setTimeout(() => {
    messageEl.classList.remove('show');
  }, 3000);
}

// Manejar clic en tarjeta de votación
function handleVoteCardClick(event) {
  const card = event.currentTarget;
  const voteOption = card.dataset.vote;
  const videoUrl = card.dataset.video || videoLinks[voteOption];
  
  // Registrar el voto
  registerVote(voteOption);
  
  // Mostrar mensaje
  showMessage('vote-message', `¡Gracias por votar por ${voteOption.charAt(0).toUpperCase() + voteOption.slice(1)}!`);
  
  // Animación de la tarjeta
  card.style.transform = 'scale(0.95)';
  setTimeout(() => {
    card.style.transform = '';
  }, 200);
  
  // Redirigir al video después de un breve delay
  setTimeout(() => {
    window.open(videoUrl, '_blank');
  }, 1000);
}

// Obtener propuestas desde localStorage
function getProposals() {
  const proposals = localStorage.getItem('universidadPropuestas');
  if (proposals) {
    return JSON.parse(proposals);
  }
  return [];
}

// Guardar propuestas en localStorage
function saveProposals(proposals) {
  localStorage.setItem('universidadPropuestas', JSON.stringify(proposals));
}

// Mostrar propuestas
function displayProposals() {
  const proposals = getProposals();
  const container = document.getElementById('propuestas-container');
  
  if (proposals.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #666;">Aún no hay propuestas. ¡Sé el primero en compartir tu idea!</p>';
    return;
  }
  
  container.innerHTML = proposals.map(proposal => `
    <div class="propuesta-item">
      <div class="propuesta-header">
        <span class="propuesta-author">${escapeHtml(proposal.nombre)}</span>
        <span class="propuesta-date">${proposal.fecha}</span>
      </div>
      <div class="propuesta-text">${escapeHtml(proposal.propuesta)}</div>
    </div>
  `).reverse().join('');
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Manejar envío del formulario de propuestas
function handleProposalSubmit(event) {
  event.preventDefault();
  
  const form = event.target;
  const nombre = form.nombre.value.trim();
  const email = form.email.value.trim();
  const propuesta = form.propuesta.value.trim();
  
  if (!nombre || !email || !propuesta) {
    showMessage('form-message', 'Por favor completa todos los campos', 'error');
    return;
  }
  
  // Crear nueva propuesta
  const newProposal = {
    nombre,
    email,
    propuesta,
    fecha: new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  };
  
  // Guardar propuesta
  const proposals = getProposals();
  proposals.push(newProposal);
  saveProposals(proposals);
  
  // Mostrar mensaje de éxito
  showMessage('form-message', '¡Gracias por tu propuesta! Ha sido enviada exitosamente.', 'success');
  
  // Limpiar formulario
  form.reset();
  
  // Actualizar lista de propuestas
  displayProposals();
  
  // Scroll suave a las propuestas
  setTimeout(() => {
    document.getElementById('propuestas-container').scrollIntoView({ 
      behavior: 'smooth',
      block: 'nearest'
    });
  }, 500);
}

// Smooth scroll para los enlaces de navegación
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// Inicializar la aplicación
function init() {
  // Actualizar display de votos al cargar
  updateVoteDisplay();
  
  // Agregar event listeners a las tarjetas de votación
  document.querySelectorAll('.vote-card').forEach(card => {
    card.addEventListener('click', handleVoteCardClick);
  });
  
  // Agregar event listener al formulario de propuestas
  const proposalForm = document.getElementById('propuestas-form');
  if (proposalForm) {
    proposalForm.addEventListener('submit', handleProposalSubmit);
  }
  
  // Mostrar propuestas existentes
  displayProposals();
  
  // Inicializar smooth scroll
  initSmoothScroll();
  
  // Agregar efecto parallax al header (opcional)
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const header = document.getElementById('mainheader');
    if (header && scrolled < window.innerHeight) {
      header.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
  });
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Exportar funciones para uso en consola (debugging)
window.universidadPublica = {
  getVotes,
  resetVotes: () => {
    localStorage.removeItem('universidadVotos');
    updateVoteDisplay();
    console.log('Votos reseteados');
  },
  getProposals,
  resetProposals: () => {
    localStorage.removeItem('universidadPropuestas');
    displayProposals();
    console.log('Propuestas reseteadas');
  }
};
