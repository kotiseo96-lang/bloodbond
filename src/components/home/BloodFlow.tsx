import styles from "./BloodDrop.module.css"

/** Two slow waves of blood along the bottom of the first slide. Decoration only. */
export default function BloodFlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[20vh] overflow-hidden">
      <svg viewBox="0 0 2400 200" preserveAspectRatio="none" className={`absolute inset-y-0 left-0 h-full w-[200%] ${styles.flowBack}`}>
        <path
          d="M0 90C200 20 400 20 600 90S1000 160 1200 90S1600 20 1800 90S2200 160 2400 90V200H0Z"
          fill="#5a0710"
          opacity=".55"
        />
      </svg>
      <svg viewBox="0 0 2400 200" preserveAspectRatio="none" className={`absolute inset-y-0 left-0 h-full w-[200%] ${styles.flowFront}`}>
        <path
          d="M0 140C100 105 200 105 300 140S500 175 600 140S800 105 900 140S1100 175 1200 140S1400 105 1500 140S1700 175 1800 140S2000 105 2100 140S2300 175 2400 140V200H0Z"
          fill="#8e0c17"
          opacity=".6"
        />
      </svg>
    </div>
  )
}
