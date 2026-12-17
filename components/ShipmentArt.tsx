// The front of the box hides the computer as it drops in. The lid and label
// follow it, so a carrier timeout can leave the same parcel visibly intact.
export default function ShipmentArt({ postcode }: { postcode: string }) {
  return (
    <svg
      className="shipment-art"
      viewBox="0 0 480 262"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g className="shipment-map">
        <path
          className="shipment-origin"
          pathLength="1"
          d="M33 176c31 14 67 5 69-22s-65-20-45-56c16-29 66-1 96-20s41-42 91-22"
        />
        <path
          className="shipment-route"
          pathLength="1"
          d="M296 190c48-6 125 21 133-21 7-35-75-18-68-61 4-23 27-26 48-26"
        />
        <circle cx="33" cy="176" r="5" fill="var(--art-paper)" />
        <path d="M112 46v14m-7-7h14m242 139v14m-7-7h14M50 214v8m-4-4h8m286-186v8m-4-4h8" />
        <path
          d="M20 194l68 31 52-24m212-42 103 48m-80-154 38-18 46 22"
          opacity=".3"
        />
      </g>
      <g className="shipment-pin" transform="translate(409 82)">
        <ellipse rx="13" ry="5" fill="var(--art-mid)" />
        <path
          d="M0-3Q-19-24-19-35a19 19 0 1 1 38 0Q19-24 0-3Z"
          fill="var(--art-ink)"
        />
        <circle cy="-35" r="7" stroke="none" fill="var(--art-paper)" />
      </g>

      <g transform="translate(-4 2)">
        <path
          d="m134 200 110 52 114-54-110-52Z"
          fill="currentColor"
          opacity=".09"
          stroke="none"
        />
        <path
          d="m155 133 89-42 89 42v50l-89 42-89-42Z"
          fill="var(--art-deep)"
        />
        <path d="m155 133 89-42v84l-89 8Z" fill="var(--art-ink)" />
        <g className="shipment-flaps" fill="var(--art-mid)">
          <path d="m155 133 89-42-34-18-89 42Z" />
          <path d="m333 133-89-42 34-18 89 42Z" />
        </g>

        <g className="shipment-laptop">
          <g transform="translate(0 11)">
            <path
              d="m183 78 61-29 61 29v5l-61 29-61-29Z"
              fill="var(--art-mid)"
            />
            <path d="m183 78 61-29 61 29-61 29Z" fill="var(--art-paper)" />
            <path
              d="m205 77 39-19 46 22-39 19Z"
              fill="var(--art-mid)"
              strokeWidth="1"
            />
            <path
              d="m215 73 46 21m-37-26 46 21m-36-26 45 21m-62-2 38-18m-27 23 38-18m-26 24 38-18"
              strokeWidth="1"
            />
            {/* Local x follows the hinge, so the lid can fold flat onto the keys. */}
            <g transform="matrix(1 .475 0 1 244 49)">
              <g className="shipment-screen">
                <rect
                  x="0"
                  y="-49"
                  width="61"
                  height="49"
                  rx="3"
                  fill="var(--art-ink)"
                />
                <g className="shipment-display">
                  <rect
                    x="4"
                    y="-45"
                    width="53"
                    height="41"
                    rx="1"
                    fill="var(--art-deep)"
                    stroke="var(--art-paper)"
                    strokeWidth="1"
                  />
                  <path
                    d="m21-31-7 7 7 7m19-14 7 7-7 7m-13 3 7-20"
                    stroke="var(--art-paper)"
                    strokeWidth="2.3"
                  />
                </g>
              </g>
            </g>
            <path
              className="shipment-display"
              d="m186 32 13 6m-19 8h13m10-26 7 11"
            />
          </g>
        </g>

        <path d="m155 133 89 42v64l-89-42Z" fill="var(--art-mid)" />
        <path d="m333 133-89 42v64l89-42Z" fill="var(--art-light)" />
        <path
          d="m167 191 23 11m-18-12v-15l-4 3m4-3 4 7m9 14v-15l-4 3m4-3 4 7"
          strokeWidth="2"
        />
        <g className="shipment-flaps" fill="var(--art-light)">
          <path d="m155 133 89 42-25 23-89-42Z" />
          <path d="m333 133-89 42 25 23 89-42Z" />
        </g>
        <g className="shipment-lid">
          <path d="m155 133 89-42 89 42-89 42Z" fill="var(--art-light)" />
          <path
            d="m191 116 17-8 89 42v22l-17 8v-22Z"
            fill="var(--art-mid)"
            strokeWidth="1"
          />
          <path d="m200 112 89 42" strokeWidth="1" strokeDasharray="3 3" />
          <g transform="matrix(1 .472 0 1 197 160)">
            <rect width="37" height="36" rx="2" fill="var(--art-paper)" />
            <text
              x="18"
              y="13"
              fontSize="11"
              fontWeight="600"
              fontFamily="monospace"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
            >
              {postcode}
            </text>
            <path d="M5 18v12m3-12v12m6-12v12m3-12v12m8-12v12m6-12v12" />
            <path d="M11 18v12m10-12v12m7-12v12" strokeWidth="3" />
          </g>
        </g>
      </g>
      <g className="shipment-result" transform="translate(245 56)">
        <circle r="26" fill="var(--art-paper)" />
        <path
          className="shipment-tick"
          d="m-12 0 8 8 16-17"
          strokeWidth="4"
          pathLength="1"
        />
        <path className="shipment-alert" d="M0-12V3m0 8v1" strokeWidth="4" />
      </g>
    </svg>
  );
}
