const canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// Dimensiones del canvas
const window_height = window.innerHeight;
const window_width = window.innerWidth;
canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

// Contador de estrellas eliminadas
let removedCount = 0;

// Mostrar contador en pantalla
function drawCounter() {
  ctx.font = "24px Arial";
  ctx.fillStyle = "#333";
  ctx.textAlign = "right";
  ctx.fillText(`Eliminadas: ${removedCount}`, window_width - 20, 30);
}

// --- Clase Estrella ---
class Star {
  constructor(x, y, size, color, speed) {
    this.posX = x;
    this.posY = y;
    this.size = size;
    this.color = color;
    this.speed = speed;
  }

  draw(context) {
    context.beginPath();
    context.fillStyle = this.color;
    this.drawStar(context, this.posX, this.posY, 5, this.size / 2, this.size / 4);
    context.fill();
  }

  // Dibuja una estrella
  drawStar(context, x, y, points, outerRadius, innerRadius) {
    const step = Math.PI / points;
    context.moveTo(x, y - outerRadius);
    for (let i = 0; i < 2 * points; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = i * step - Math.PI / 2;
      context.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
    }
    context.closePath();
  }

  update(context) {
    this.posY += this.speed;
    this.draw(context);

    // Reiniciar arriba si sale del canvas
    if (this.posY - this.size > window_height) {
      this.resetPosition();
    }
  }

  // Reinicia la posición arriba
  resetPosition() {
    this.posY = -this.size;
    this.posX = Math.random() * (window_width - this.size * 2) + this.size;
    this.speed = Math.random() * 3 + 1; // nueva velocidad aleatoria
  }

  // Detectar clic dentro del área aproximada de la estrella
  isClicked(mouseX, mouseY) {
    const dx = this.posX - mouseX;
    const dy = this.posY - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.size / 1.2; // área aproximada de clic
  }
}

// Arreglo de estrellas
let stars = [];

// Crear estrellas iniciales
function generateStars(n) {
  for (let i = 0; i < n; i++) {
    let size = Math.random() * 30 + 25;
    let x = Math.random() * (window_width - size * 2) + size;
    let y = -Math.random() * window_height;
    let color = `hsl(${Math.random() * 360}, 90%, 55%)`;
    let speed = Math.random() * 3 + 1;
    stars.push(new Star(x, y, size, color, speed));
  }
}

// Detectar clic del mouse
canvas.addEventListener("click", function (event) {
  const rect = canvas.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  for (let i = stars.length - 1; i >= 0; i--) {
    if (stars[i].isClicked(mouseX, mouseY)) {
      removedCount++; // aumenta el contador
      stars.splice(i, 1); // elimina la estrella
      addNewStar(); // añade una nueva arriba
      break;
    }
  }
});

// Agregar nueva estrella
function addNewStar() {
  let size = Math.random() * 30 + 25;
  let x = Math.random() * (window_width - size * 2) + size;
  let y = -size;
  let color = `hsl(${Math.random() * 360}, 90%, 55%)`;
  let speed = Math.random() * 3 + 1;
  stars.push(new Star(x, y, size, color, speed));
}

// Animación principal
function animate() {
  ctx.clearRect(0, 0, window_width, window_height);
  stars.forEach(star => star.update(ctx));
  drawCounter();
  requestAnimationFrame(animate);
}

// Iniciar
generateStars(20);
animate();
