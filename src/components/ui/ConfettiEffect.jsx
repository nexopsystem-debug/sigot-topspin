import React, { useEffect, useRef } from 'react';

export function ConfettiEffect({ active, duration = 5000, onComplete }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!active) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        const startTime = Date.now();

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const colors = ['#FF2E4C', '#06B6D4', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'];
        const particles = [];
        const particleCount = 180;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                // Distribuir algunas partículas cayendo y otras más arriba
                this.y = Math.random() * -canvas.height - 20;
                this.size = Math.random() * 8 + 6;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.speedX = Math.random() * 4 - 2;
                this.speedY = Math.random() * 3 + 4;
                this.rotation = Math.random() * 360;
                this.rotationSpeed = Math.random() * 5 - 2.5;
                this.wobbleSpeed = Math.random() * 0.05 + 0.01;
            }

            update() {
                this.y += this.speedY;
                this.x += this.speedX + Math.sin(Date.now() * this.wobbleSpeed) * 0.6;
                this.rotation += this.rotationSpeed;

                // Si cae del todo, volver a lanzar desde arriba si aún queda tiempo
                if (this.y > canvas.height) {
                    const elapsed = Date.now() - startTime;
                    if (elapsed < duration - 1500) { // Dejar de lanzar al final
                        this.y = -20;
                        this.x = Math.random() * canvas.width;
                        this.speedY = Math.random() * 3 + 4;
                    }
                }
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate((this.rotation * Math.PI) / 180);
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
                ctx.restore();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const elapsed = Date.now() - startTime;
            if (elapsed < duration) {
                // Dibujar y actualizar sólo partículas activas
                let activeParticles = 0;
                particles.forEach((p) => {
                    if (p.y <= canvas.height + 20) {
                        p.update();
                        p.draw();
                        activeParticles++;
                    }
                });

                if (activeParticles > 0) {
                    animationFrameId = requestAnimationFrame(animate);
                } else {
                    if (onComplete) onComplete();
                }
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (onComplete) onComplete();
            }
        };

        animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [active, duration, onComplete]);

    if (!active) return null;

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-[200]"
            style={{ width: '100%', height: '100%' }}
        />
    );
}

export default ConfettiEffect;
