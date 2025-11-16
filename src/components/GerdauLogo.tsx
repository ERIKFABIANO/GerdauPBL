export const GerdauLogo = ({ className = "w-10 h-10" }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background azul */}
      <rect width="200" height="200" fill="#08345A" rx="8"/>
      
      {/* Primeiro G (esquerda) - branco por fora, amarelo por dentro */}
      <g>
        {/* Parte externa branca do G */}
        <path
          d="M50 60 C50 45, 60 38, 75 38 C85 38, 92 42, 95 48 L85 54 C83 50, 80 46, 75 46 C68 46, 62 50, 62 60 L62 140 C62 150, 68 154, 75 154 C80 154, 83 152, 85 148 L85 110 L70 110 L70 98 L100 98 L100 152 C95 158, 86 162, 75 162 C58 162, 50 155, 50 140 Z"
          fill="white"
        />
        {/* Parte interna amarela do G */}
        <path
          d="M62 60 C62 50, 68 46, 75 46 C80 46, 83 48, 85 52 L85 110 L75 110 C72 110, 70 108, 70 105 L70 65 C70 58, 72 56, 75 56 C78 56, 80 58, 82 60 L82 90 L90 90 L90 148 C88 152, 85 154, 75 154 C68 154, 62 150, 62 140 Z"
          fill="#F4C300"
        />
      </g>
      
      {/* Segundo G (direita, espelhado) - branco por fora, amarelo por dentro */}
      <g>
        {/* Parte externa branca do G espelhado */}
        <path
          d="M150 140 C150 155, 140 162, 125 162 C115 162, 108 158, 105 152 L115 146 C117 150, 120 154, 125 154 C132 154, 138 150, 138 140 L138 60 C138 50, 132 46, 125 46 C120 46, 117 48, 115 52 L115 90 L130 90 L130 102 L100 102 L100 48 C105 42, 114 38, 125 38 C142 38, 150 45, 150 60 Z"
          fill="white"
        />
        {/* Parte interna amarela do G espelhado */}
        <path
          d="M138 140 C138 150, 132 154, 125 154 C120 154, 117 152, 115 148 L115 90 L125 90 C128 90, 130 92, 130 95 L130 135 C130 142, 128 144, 125 144 C122 144, 120 142, 118 140 L118 110 L110 110 L110 52 C112 48, 115 46, 125 46 C132 46, 138 50, 138 60 Z"
          fill="#F4C300"
        />
      </g>
    </svg>
  );
};
