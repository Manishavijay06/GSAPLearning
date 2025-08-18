import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import "../styles/ScrambleButton.css";
import play from "../assets/run.svg";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrambleTextPlugin, useGSAP);

export default function ScrambleButton() {
    const welcomeRef=useRef(null);
    const [animate,showAnimation]=useState(false);
  const [run, setRun] = useState(true);
  const ideRef = useRef(null);
  const linesStageRef = useRef(null);
  const codeStageRef = useRef(null);
  const codeTextRef = useRef(null);
  const ballRef = useRef(null);
  const [lineBlocks, setLineBlocks] = useState([]);

  const codeSnippet = `let me = 'bored_in_class';
console.log('yawns…');
let curiosity = 0;
curiosity++; // noticed something shiny

let idea = 'animations?';
console.log('Hmm… let me try this…');

let code = 'scramble_text();'
try { runAnimations(code); }
catch (e) { console.log('oops…'); }

console.log('wait… this is kinda fun!');

let excitement = 100;
excitement++; // getting more into it
console.log('I am making lines dance!');

let skill = 'new';
skill += ' but cool';

console.log('Wow, I actually like this');
alert('Boredom defeated! 🎉');`;

  useGSAP(() => {
    gsap.fromTo(
      ideRef.current,
      {
        scale: 0.5,
        x: "-1200px",
      },
      {
        x: "0",
        scale: 1,
        duration: 1,
      }
    );
  });

  useEffect(() => {
    if (linesStageRef.current && codeStageRef.current) {
      gsap.set(linesStageRef.current, { x: 0, autoAlpha: 1 });
      gsap.set(codeStageRef.current, { x: "100%", autoAlpha: 0 });
    }
  }, []);

  useEffect(() => {
    const colors = [
      "rgba(231, 213, 140, 0.7)",
      "rgba(231, 135, 135, 0.7)",
      "rgba(107, 191, 89, 0.7)",
    ];
    const numLines = 16;
    const generated = Array.from({ length: numLines }, () => {
      const numBlocks = Math.floor(Math.random() * 4) + 0;
      const blocks = Array.from({ length: numBlocks }, (_, i) => {
        const color = numBlocks === 1 ? "#ffffff" : colors[Math.floor(Math.random() * colors.length)];
        const marginRight = i < numBlocks - 1 ? `${8 + Math.floor(Math.random() * 24)}px` : "0px"; 
        return {
          width: `${80 + Math.floor(Math.random() * 240)}px`,
          height: "70%",
          borderRadius: "4px",
          backgroundColor: color,
          marginRight,
        };
      });
      return blocks;
    });
    setLineBlocks(generated);
  }, []);

  const spawnParticleBurst = (container, count = 14) => {
    if (!container) return;
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement('div');
      const size = 20 + Math.floor(Math.random() * 20); 
      particle.style.position = 'absolute';
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.borderRadius = '50%';
      particle.style.backgroundColor = 'rgb(255, 228, 122)';
      particle.style.left = '50%';
      particle.style.bottom = '16px';
      particle.style.transform = 'translateX(-50%)';
      particle.style.pointerEvents = 'none';
      container.appendChild(particle);
      gsap.to(particle, {
        x: (Math.random() - 0.5) * 340,
        y: (Math.random() - 0.5) * 240 - 120,
        scale: 0.6,
        duration: 1.25,
        ease: 'power2.out',
        opacity: 0,
        onComplete: () => particle.remove(),
      });
    }
  };
  useEffect(() => {
    if (!animate) return;
    const container = welcomeRef.current || ideRef.current;
    spawnParticleBurst(container, 14);

    if (ballRef.current) {
      gsap.set(ballRef.current, { opacity: 1, y: 0 });
      gsap
        .timeline()
        .to(ballRef.current, { y: -140, duration: 0.5, ease: 'power2.out' })
        .to(ballRef.current, { y: 0, duration: 0.6, ease: 'bounce.out' });
    }
  }, [animate]);

  const handleBallClick = () => {
    if (!ballRef.current) return;
    // Burst on every click
    spawnParticleBurst(welcomeRef.current || ideRef.current, 16);
    gsap.killTweensOf(ballRef.current);
    gsap.set(ballRef.current, { transformOrigin: '50% 100%' });
    const tl = gsap.timeline();
    tl.to(ballRef.current, { y: -400, duration: 0.45, ease: 'power2.out' })
      .to(ballRef.current, { y: 0, duration: 0.6, ease: 'bounce.out' });
  };

  const scramble = () => {
    if (!run) return; 
    const tl = gsap.timeline();
    tl.to(
      linesStageRef.current,
      {
        x: '-100%',
        autoAlpha: 0,
        duration: 0.6,
        ease: 'power2.inOut',
      },
    
      0
    )
      .fromTo(
        codeStageRef.current,
        { x: '100%', autoAlpha: 0 },
        { x: '0%', autoAlpha: 1, duration: 1, ease: 'power2.inOut' },
        0
      )
      .add(() => {
        const preEl = codeStageRef.current;
        const codeEl = codeTextRef.current;
        if (!preEl || !codeEl) return;
        codeEl.textContent = '';
        const obj = { i: 0 };
        const total = codeSnippet.length;
        const secondsPerChar = 0.02;
        gsap.to(obj, {
          i: total,
          duration: Math.max(1, total * secondsPerChar),
          ease: 'none',
          onUpdate: () => {
            const n = Math.floor(obj.i);
            codeEl.textContent = codeSnippet.slice(0, n);
            preEl.scrollTop = preEl.scrollHeight;
          },
          onComplete: () => {
            gsap.to(codeStageRef.current, { y: '-800px', autoAlpha: 0, duration: 0.8, ease: 'power2.out' });
            showAnimation(true);
          },
        });
      }, '>');
    setRun(false);
  };

  return (
    <>
      <div className="ScrambleExample">
        <div className="IDE" ref={ideRef}>
          <div className="navbar-ide">
            <div className="items">
              <div className="dot1 dots"></div>
              <div className="dot2 dots"></div>
              <div className="dot3 dots"></div>
              <div className="run" onClick={scramble}>
                <img src={play} />
              </div>
            </div>
          </div>
          <div className="text-ide-components">
            <div
              ref={linesStageRef}
              style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", padding:"20px" }}
            >
              {lineBlocks.map((blocks, lineIndex) => (
                <div className="lines" key={lineIndex}>
                  {blocks.map((block, blockIndex) => (
                    <div
                      key={blockIndex}
                      style={{
                        width: block.width,
                        height: block.height,
                        borderRadius: block.borderRadius,
                        backgroundColor: block.backgroundColor,
                        marginRight: block.marginRight,
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>

            <pre
              ref={codeStageRef}
              style={{
                position: "absolute",
                inset: 0,
                margin: 0,
                padding: "16px",
                overflow: "auto",
                whiteSpace: "pre-wrap",
                color: "rgba(255,255,255,0.85)",
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
                fontSize: "14px",
                lineHeight: 1.6,
                background: "transparent",
              }}
            >
              <code ref={codeTextRef} />
            </pre>
            {animate && (
                <div className="final-div" ref={welcomeRef}>
                    <div
                      className="ball"
                      ref={ballRef}
                      onClick={handleBallClick}
                      style={{
                        opacity: 0,
                        width: "90px",
                        height: "90px",
                        borderRadius: "50%",
                        backgroundColor: "rgb(255, 228, 122)",
                      }}
                    ></div>
                </div>
            )}
          </div>
        </div>
    </div>
    </>
  );
}
