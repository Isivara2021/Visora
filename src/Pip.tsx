export function Isii({ happy = false }: { happy?: boolean }) {
  return (
    <svg aria-hidden="true" className="pip" viewBox="0 0 180 164">
      <ellipse cx="89" cy="153" rx="46" ry="7" fill="#dcd4f7" />
      <g
        stroke="#382556"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M75 114 Q74 147 54 139 M105 120 Q107 145 126 139"
          fill="none"
          strokeWidth="8"
        />
        <path
          d="M45 89 Q22 115 11 93 M133 94 Q166 105 168 74"
          fill="none"
          strokeWidth="7"
        />
        <path
          d="M70 24 Q89 -7 109 24 L123 43 L148 49 Q177 57 156 83 L138 101 L138 123 Q138 148 112 137 L89 126 L64 137 Q38 147 40 120 L41 99 L21 80 Q1 55 33 48 L57 43Z"
          fill="#ffbb24"
        />
        <path
          d="M73 24 Q90 2 106 25 L120 46 L148 53 Q169 59 151 78 L133 95 L131 112 Q131 132 111 123 L90 113 L65 124 Q44 134 46 111 L47 95 L26 74 Q12 57 35 52 L60 47Z"
          fill="#ffdf55"
          stroke="none"
        />
        <path
          d="M75 34 Q83 19 92 22"
          fill="none"
          stroke="#fff5b6"
          strokeWidth="7"
        />
        {[68, 110].map((x) => (
          <g key={x}>
            <ellipse
              cx={x < 90 ? 54 : 124}
              cy="85"
              rx="9"
              ry="5"
              stroke="none"
              fill="#ff9482"
            />
            {happy ? (
              <path
                d={`M${x - 7} 73 q7 -14 14 0`}
                fill="none"
                strokeWidth="6"
              />
            ) : (
              <>
                <ellipse cx={x} cy="70" rx="6" ry="10" fill="#382556" />
                <circle cx={x + 2} cy="66" r="3" fill="white" stroke="none" />
              </>
            )}
          </g>
        ))}
        <path
          d="M78 84 Q90 88 100 84 Q98 109 84 99 Q78 95 78 84"
          fill="#f8757c"
        />
      </g>
    </svg>
  );
}
