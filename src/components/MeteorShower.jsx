import React from 'react';

const MeteorShower = () => {
  return (
    <div aria-hidden="true" className="nebula-bg">
      {/* Top Left Deep Violet Nebula */}
      <div className="nebula-glow nebula-violet"></div>
      
      {/* Right Middle Teal Nebula */}
      <div className="nebula-glow nebula-teal"></div>
      
      {/* Bottom Center Indigo Nebula */}
      <div className="nebula-glow nebula-indigo"></div>

      {/* Subtle telemetry grid overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20 z-0" 
        style={{
          backgroundImage: `
            linear-gradient(rgba(56, 189, 248, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, transparent 80%)'
        }}
      />
    </div>
  );
};

export default MeteorShower;
