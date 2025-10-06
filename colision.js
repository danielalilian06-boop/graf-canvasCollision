const canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// Dimensiones del canvas
const window_height = window.innerHeight;
const window_width = window.innerWidth;
canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

class Circle {
  constructor(x, y, radius, color, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.color = color;
    this.originalColor = color; // Guardar color original
    this.text = text;
    this.speed = speed;
    this.dx = 1 * this.speed;
    this.dy = 1 * this.speed;
    this.isFlashing = false; // Indica si está "flasheando"
  }

  draw(context) {
    context.beginPath();
    context.strokeStyle = this.color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "20px Arial";
    context.fillText(this.text, this.posX, this.posY);
    context.lineWidth = 2;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.stroke();
    context.closePath();
  }

  update(context) {
    this.draw(context);

    // Actualizar posición
    this.posX += this.dx;
    this.posY += this.dy;

    // Rebotar en los bordes
    if (this.posX + this.radius > window_width || this.posX - this.radius < 0) {
      this.dx = -this.dx;
    }
    if (this.posY + this.radius > window_height || this.posY - this.radius < 0) {
      this.dy = -this.dy;
    }
  }

  // Detectar colisión con otro círculo
  detectCollision(other) {
    const dx = this.posX - other.posX;
    const dy = this.posY - other.posY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < this.radius + other.radius;
  }

  // Separar círculos si están atorados (superpuestos)
  resolveOverlap(other) {
    const dx = this.posX - other.posX;
    const dy = this.posY - other.posY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return; // Evitar división por 0

    const overlap = this.radius + other.radius - distance;
    if (overlap > 0) {
      // Moverlos en direcciones opuestas a lo largo de la línea entre ellos
      const correctionX = (dx / distance) * (overlap / 2);
      const correctionY = (dy / distance) * (overlap / 2);

      this.posX += correctionX;
      this.posY += correctionY;
      other.posX -= correctionX;
      other.posY -= correctionY;
    }
  }

  // Rebota (invierte dirección)
  bounce() {
    this.dx = -this.dx;
    this.dy = -this.dy;
  }

  // Cambia color temporalmente (efecto flash)
  flashColor() {
    if (!this.isFlashing) {
      this.isFlashing = true;
      this.color = "#0000FF";
      setTimeout(() => {
        this.color = this.originalColor;
        this.isFlashing = false;
      }, 200); // 200 ms de flash azul
    }
  }
}

// Arreglo de círculos
let circles = [];

// Generar círculos aleatorios
function generateCircles(n) {
  for (let i = 0; i < n; i++) {
    let radius = Math.random() * 30 + 20;
    let x = Math.random() * (window_width - radius * 2) + radius;
    let y = Math.random() * (window_height - radius * 2) + radius;
    let color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    let speed = Math.random() * 4 + 1;
    let text = `C${i + 1}`;
    circles.push(new Circle(x, y, radius, color, text, speed));
  }
}

// Verificar colisiones entre círculos
function checkCollisions() {
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      let c1 = circles[i];
      let c2 = circles[j];

      if (c1.detectCollision(c2)) {
        // Separar si están atorados
        c1.resolveOverlap(c2);

        // Cambiar color temporalmente
        c1.flashColor();
        c2.flashColor();

        // Rebotar en dirección contraria
        c1.bounce();
        c2.bounce();
      }
    }
  }
}

// Animar los círculos
function animate() {
  ctx.clearRect(0, 0, window_width, window_height);
  checkCollisions(); // Verificar colisiones
  circles.forEach(circle => circle.update(ctx));
  requestAnimationFrame(animate);
}

// Iniciar
generateCircles(20);
animate();
