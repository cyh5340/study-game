# Level and physics reference

Which mission tests which physics, which function in `physics.js` produces its answer, and which test checks it.

## How a campaign is built

- `levels.js` has **38 mission generators** in **10 sections** ([levels.js:278](levels.js#L278)).
- `createCampaign(seed)` plays each section **twice** (pass 1, then pass 2) with new numbers before moving to the next section. 38 × 2 = **76 missions**.
- A concept that is concept *k* of an *n*-concept section starting at mission *s* shows up as missions **s + k** (id suffix `-1`) and **s + n + k** (suffix `-2`).
- **Endless mode** picks a random generator for each gate (`createEndlessMission`, [levels.js:301](levels.js#L301)), so it tests the same 38 concepts.
- The same seed always gives the same numbers. The game gets a new random seed for each campaign.

Each generator returns a frozen mission object. These fields matter for grading:

| Field | Meaning |
|---|---|
| `correctValue` | The value the player must pick |
| `target` | What `calculate(correctValue)` must equal |
| `calculate(value)` | Returns the value itself for every mission except `led-resistor`, where it simulates the LED current with `ledSeriesCurrent` |
| `choices` | 3 options: the answer plus 2 distractors (deduplicated to 6 significant figures; distractors are rearranged so the answer is the lowest, middle or highest choice one time in three each, see `unbracket`, [levels.js:37](levels.js#L37)) |
| `equation(value, result)` | The worked solution shown after the run |

Grading: a campaign run passes when `nearlyEqual(calculate(choice), target, 1e-8)` ([game.js:156](game.js#L156)). An endless gate passes when the lane's value `nearlyEqual`s `correctValue` ([game.js:385](game.js#L385)). In both modes, picking an LED resistor that is too small fails as "fried" ([game.js:334](game.js#L334) in the campaign, [game.js:393](game.js#L393) in endless).

## Level map

"By construction" means the generator picks the answer first, then builds the givens from it with the inverse function. For example, it picks I and R, then sets V = `ohmsVoltage(I, R)`, so the answer to "find I" is exactly V ÷ R.

| # | Mission id | Section | Physics tested | Formula | Answer comes from | Generator |
|---|---|---|---|---|---|---|
| 1, 4 | `led-resistor` | Ohm's law | LED current-limiting resistor | I = (Vs − VLED) ÷ R | `ohmsResistance`; graded with `ledSeriesCurrent` | [levels.js:67](levels.js#L67) |
| 2, 5 | `ohms-current` | Ohm's law | Ohm's law, solve for I | I = V ÷ R | by construction (`ohmsVoltage`) | [levels.js:76](levels.js#L76) |
| 3, 6 | `ohms-resistance` | Ohm's law | Ohm's law, solve for R | R = V ÷ I | `ohmsResistance` | [levels.js:81](levels.js#L81) |
| 7, 10 | `series-total` | Series circuits | Series equivalent resistance | Rₜ = R₁ + R₂ + R₃ | `seriesResistance` | [levels.js:86](levels.js#L86) |
| 8, 11 | `series-current` | Series circuits | Same current everywhere in a series loop | I = V ÷ Rₜ | by construction (`ohmsVoltage`) | [levels.js:91](levels.js#L91) |
| 9, 12 | `series-drop` | Series circuits | Voltage drop across a resistor | V = IR | `ohmsVoltage` | [levels.js:96](levels.js#L96) |
| 13, 16 | `parallel-total` | Parallel circuits | Parallel equivalent resistance | Rₜ = R₁R₂ ÷ (R₁ + R₂) | `parallelResistance` | [levels.js:102](levels.js#L102) |
| 14, 17 | `branch-current` | Parallel circuits | Every branch gets the full voltage | Ibranch = V ÷ Rbranch | by construction (`ohmsVoltage`) | [levels.js:107](levels.js#L107) |
| 15, 18 | `parallel-current` | Parallel circuits | KCL: branch currents add | Iₜ = I₁ + I₂ | **inline `i1 + i2`, no physics.js function** | [levels.js:112](levels.js#L112) |
| 19, 22 | `mixed-equivalent` | Mixed circuits | Reduce the parallel part first, then add series | Rₜ = Rs + R₁‖R₂ | `parallelResistance` + `seriesResistance` | [levels.js:117](levels.js#L117) |
| 20, 23 | `mixed-current` | Mixed circuits | Source current from the reduced network | Iₜ = V ÷ Rₜ | by construction (`ohmsVoltage`) | [levels.js:122](levels.js#L122) |
| 21, 24 | `mixed-section-voltage` | Mixed circuits | Shared voltage across a parallel section | Vsection = I × Rsection | `ohmsVoltage` | [levels.js:127](levels.js#L127) |
| 25, 28 | `power-vi` | Power | Electrical power | P = VI | `powerFromVoltageCurrent` | [levels.js:132](levels.js#L132) |
| 26, 29 | `power-i2r` | Power | Resistor heating | P = I²R | `powerFromCurrent` | [levels.js:137](levels.js#L137) |
| 27, 30 | `fuse-limit` (boss) | Power | Minimum resistance for a current limit | Rmin = V ÷ Imax | by construction (`ohmsVoltage`) | [levels.js:142](levels.js#L142) |
| 31, 38 | `capacitor-charge` | Capacitors | Stored charge | Q = CV | `capacitorCharge` | [levels.js:153](levels.js#L153) |
| 32, 39 | `capacitor-energy` | Capacitors | Stored energy | E = ½CV² | `capacitorEnergy` | [levels.js:158](levels.js#L158) |
| 33, 40 | `series-capacitance` | Capacitors | Series capacitors (combine like parallel resistors) | Cₜ = C₁C₂ ÷ (C₁ + C₂) | `seriesCapacitance` | [levels.js:163](levels.js#L163) |
| 34, 41 | `parallel-capacitance` | Capacitors | Parallel capacitors add | Cₜ = C₁ + C₂ | `parallelCapacitance` | [levels.js:168](levels.js#L168) |
| 35, 42 | `rc-time-constant` | Capacitors | RC time constant | τ = RC | `rcTimeConstant` | [levels.js:173](levels.js#L173) |
| 36, 43 | `charging-voltage` | Capacitors | Exponential charging at t = nτ | V = V₀(1 − e^(−t/RC)) | `capacitorChargingVoltage` | [levels.js:178](levels.js#L178) |
| 37, 44 | `discharging-voltage` | Capacitors | Exponential discharge at t = nτ | V = V₀e^(−t/RC) | `capacitorDischargingVoltage` | [levels.js:184](levels.js#L184) |
| 45, 47 | `voltage-divider` | Circuit laws | Unloaded voltage divider | Vout = Vin × R₂ ÷ (R₁ + R₂) | `voltageDividerOutput` | [levels.js:268](levels.js#L268) |
| 46, 48 | `kvl-source` | Circuit laws | KVL: the source rise equals the sum of the drops | Vs = Vdrop1 + Vdrop2 | `loopSourceVoltage` | [levels.js:273](levels.js#L273) |
| 49, 51 | `opamp-gain` | Op amps and transistors | Ideal inverting amplifier gain | \|A\| = Rf ÷ Ri | `invertingGainMagnitude` | [levels.js:190](levels.js#L190) |
| 50, 52 | `bjt-base` | Op amps and transistors | BJT active-region base current | IB = IC ÷ β | `transistorBaseCurrent` | [levels.js:195](levels.js#L195) |
| 53, 57 | `binary-value` | Digital and sensing | 4-bit unsigned binary to decimal | Σ bᵢ·2ⁱ | `binaryValue` | [levels.js:200](levels.js#L200) |
| 54, 58 | `sensor-calibration` | Digital and sensing | Linear sensor calibration | T = V ÷ sensitivity | `sensorValue` | [levels.js:205](levels.js#L205) |
| 55, 59 | `adc-step` | Digital and sensing | ADC quantization step | Q = Vrange ÷ 2ⁿ | `adcStep` | [levels.js:210](levels.js#L210) |
| 56, 60 | `nyquist` | Digital and sensing | Nyquist sampling boundary | fs > 2fmax | `nyquistThreshold` | [levels.js:215](levels.js#L215) |
| 61, 69 | `motor-torque` | Motors and torque | Torque is proportional to current (slide 7) | T = Kt × I | `motorTorque` | [levels.js:225](levels.js#L225) |
| 62, 70 | `stall-torque` | Motors and torque | Stall torque from Kt and winding resistance (slide 8) | Ts = Kt × V ÷ R | `stallTorque` | [levels.js:233](levels.js#L233) |
| 63, 71 | `no-load-speed` | Motors and torque | No-load speed from the back-EMF constant (slide 8) | ωNL = V ÷ Ke | `noLoadSpeed` | [levels.js:238](levels.js#L238) |
| 64, 72 | `torque-at-speed` | Motors and torque | Torque on the linear torque–speed curve (slide 8; **Final Q16b**, HW5 4b) | T = Ts − (Ts ÷ ωNL) × ω | `loadLineTorque` | [levels.js:243](levels.js#L243) |
| 65, 73 | `geared-torque` | Motors and torque | Output torque through an N:1 gearbox (slide 8; **Final Q16c**, HW5 4d) | Ts′ = N·Ts, ωNL′ = ωNL ÷ N, then the load line | `gearedTorque` + `gearedSpeed` + `loadLineTorque` | [levels.js:248](levels.js#L248) |
| 66, 74 | `pwm-voltage` | Motors and torque | PWM average voltage (slide 23) | Veff = duty × Vs | `pwmAverageVoltage` | [levels.js:220](levels.js#L220) |
| 67, 75 | `pwm-operating-point` | Motors and torque | PWM duty cycle to reach a torque–speed operating point through a gearbox (**Final Q16d**, HW5 4c–d) | D = T ÷ Ts′ + ω ÷ ωNL′ | `pwmForOperatingPoint` (on the geared curve) | [levels.js:254](levels.js#L254) |
| 68, 76 | `mechanical-power` | Motors and torque | Mechanical power for motor sizing, rpm to rad/s (slides 9–10) | P = T × ω | `rpmToRadPerSecond` + `mechanicalPower` | [levels.js:263](levels.js#L263) |

The torque–speed missions use oz-in and rpm, the units the slides, HW5 and the final exam use. The load-line formulas work in any consistent units.

## Inputs and distractors

Distractors are listed as written, before `unbracket` rearranges them. It does one of three things, each one time in three:

- **Distractors on both sides of the answer** (most missions): keep them, or mirror one across the other (low² ÷ c or high² ÷ c), so the answer ends up lowest, middle or highest.
- **Distractors on one side** (always for `parallel-total`, `series-capacitance`, `parallel-capacitance`, `capacitor-charge` and `discharging-voltage`; for some inputs in `torque-at-speed` and `geared-torque`): keep them, flip one, or flip both across the answer (c² ÷ x). Each flipped value stays the same ratio away from the answer.
- **`mirror: false`** missions arrange the choices themselves:
  - `binary-value`, because its choices must stay whole numbers. It picks offsets of {+1, +2}, {−1, +1} or {−2, −1}.
  - `pwm-operating-point`, because a duty cycle above 100% is obviously wrong. It picks offsets of {+10, +20}, {−10, +10} or {−20, −10} percentage points. The real mistakes (forgetting the speed term, forgetting the gearbox) always land below the answer or above 100%, so they would give it away.

"½× / 2×" means half and double the correct answer.

| Mission | Input values | Distractors (the mistake each one stands for) |
|---|---|---|
| `led-resistor` | Vs ∈ {5, 9, 12} V; VLED ∈ {2, 3} V at 5 V, else {2, 2.5, 3} V; I ∈ {10, 20, 25} mA | R ÷ 10, R × 10 (decimal or mA-to-A slip) |
| `ohms-current` | R ∈ {2, 3, 4, 5, 6, 8, 10} Ω; I ∈ {1, 2, 3, 4} A | V × R (multiplied instead of divided), I ÷ 2 |
| `ohms-resistance` | R ∈ {3, 4, 5, 6, 8, 10, 12} Ω; I ∈ {1, 2, 3} A | ½×, 2× |
| `series-total` | R₁ ∈ {4, 5, 6, 8, 10}; R₂ ∈ {10, 12, 15, 18}; R₃ ∈ {20, 22, 25, 30} Ω | R₁ + R₃ (left one out), R₂ × R₃ (multiplied) |
| `series-current` | I ∈ {0.2, 0.25, 0.5, 1, 2} A; Rₜ ∈ {8, 10, 12, 20, 24, 40} Ω | ½×, 2× |
| `series-drop` | I ∈ {0.1, 0.2, 0.25, 0.5, 1, 2} A; R ∈ {4, 5, 8, 10, 20, 40} Ω | ½×, 2× |
| `parallel-total` | (R₁, R₂) ∈ {(3,6), (4,12), (5,20), (6,12), (8,8), (10,10)} Ω | (R₁ + R₂) ÷ 2 (averaged), R₁ + R₂ (treated as series) |
| `branch-current` | R ∈ {3, 4, 6, 8, 12} Ω; I ∈ {1, 2, 3} A | ½×, 2× |
| `parallel-current` | I₁ ∈ {0.5, 1, 1.5, 2, 3}; I₂ ∈ {0.5, 1, 2, 3} A | max(I₁, I₂) (counted one branch only), 2Iₜ |
| `mixed-equivalent` | Rs ∈ {2, 3, 4, 5} Ω + one of the parallel pairs above | R₁‖R₂ (forgot Rs), Rs + R₁ + R₂ (treated everything as series) |
| `mixed-current` | Rₜ ∈ {5, 6, 7, 8, 10, 12} Ω; I ∈ {1, 2, 3} A | ½×, 2× |
| `mixed-section-voltage` | R ∈ {2, 3, 4, 5, 6, 8} Ω; I ∈ {1, 2, 3} A | ½×, 2× |
| `power-vi` | V ∈ {5, 6, 9, 12, 18, 24} V; I ∈ {1, 2, 3, 4} A | ½×, 2× |
| `power-i2r` | I ∈ {1, 2, 3, 4} A; R ∈ {2, 3, 4, 5, 6, 8} Ω | ½×, 2× |
| `fuse-limit` | Imax ∈ {1, 2, 3, 4, 5} A; R ∈ {4, 5, 6, 8, 10, 12} Ω | ½×, 2× |
| `capacitor-charge` | C ∈ {10, 22, 47, 100, 220, 470} µF; V ∈ {5, 6, 9, 12} V | C ÷ V (divided instead of multiplied), Q ÷ 2 |
| `capacitor-energy` | same as `capacitor-charge` | 2E (dropped the ½), E ÷ V |
| `series-capacitance` | parallel pairs above × 10 µF (30/60, 40/120, …) | C₁ + C₂ (resistor rule), (C₁ + C₂) ÷ 2 |
| `parallel-capacitance` | (C₁, C₂) ∈ {(10,22), (22,47), (47,100), (100,220), (33,68)} µF | series formula (swapped the rules), max(C₁, C₂) |
| `rc-time-constant` | R ∈ {1, 2.2, 4.7, 10} kΩ; C ∈ {10, 22, 47, 100} µF | 5τ (time to fully charge), τ ÷ 2 |
| `charging-voltage` | Vs ∈ {5, 9, 10, 12} V; R and C as above; t = nτ, n ∈ {1, 2, 3} | Vs·e⁻ⁿ (used the discharge formula), Vs (assumed fully charged) |
| `discharging-voltage` | V₀ ∈ {5, 9, 10, 12} V; R, C, t as above | V₀(1 − e⁻ⁿ) (used the charge formula), V₀(1 − n/5) (assumed linear decay) |
| `voltage-divider` | Rtop ∈ {1, 2, 3, 4} kΩ; Rbottom ∈ {1, 2, 3} kΩ; Vs ∈ {5, 9, 12} V | ½×, 2× |
| `kvl-source` | drop₁ ∈ {2, 3, 4, 5, 6}; drop₂ ∈ {3, 4, 5, 7, 8} V | max drop (counted one drop only), 2Vs |
| `opamp-gain` | Ri ∈ {1, 2, 5} kΩ; gain ∈ {2, 3, 4, 5}; Rf = Ri × gain | ½×, 2× |
| `bjt-base` | IC ∈ {0.1, 0.2, 0.3, 0.4} A; β ∈ {50, 100, 200} | ½×, 2× |
| `binary-value` | bits ∈ {0101, 0110, 1001, 1010, 1100, 1101, 1110} | value ± 1 or ± 2 (misread the ones or twos bit), placed above, around or below the answer |
| `sensor-calibration` | T ∈ {20, 30, …, 80} °C; sensitivity fixed at 0.01 V/°C | ½×, 2× |
| `adc-step` | range ∈ {3.2, 4.8, 6.4} V; bits ∈ {4, 6, 8} | ½× (as if n + 1 bits), 2× (as if n − 1 bits) |
| `nyquist` | fmax ∈ {50, 100, 200, 500, 1000} Hz | fmax (forgot the ×2), 4fmax |
| `motor-torque` | Kt ∈ {0.1, 0.2, 0.25, 0.5} N·m/A; I ∈ {2, 3, 4, 5} A | ½×, 2× |
| `stall-torque` | Kt ∈ {0.05, 0.1, 0.2} N·m/A; V ∈ {12, 24} V; R ∈ {2, 4} Ω | Kt × V (forgot ÷ R), ½× |
| `no-load-speed` | V ∈ {6, 12, 24} V; Ke ∈ {0.02, 0.05, 0.1} V·s/rad | the rpm value (answered in rpm, not rad/s), ½× |
| `torque-at-speed` | Ts ∈ {10, 20, 50, 100} oz-in; ωNL ∈ {1000, 2000, 5000} rpm; ω = f·ωNL, f ∈ {0.2, 0.25, 0.4, 0.6, 0.75, 0.8} (not 0.5, where Ts·f equals the answer) | Ts·f (kept the part to subtract), Ts (ignored the speed) |
| `geared-torque` | Ts ∈ {10, 20, 50, 100} oz-in; ωNL ∈ {1200, 2400, 3600} rpm; N ∈ {2, 3, 4}; output ω = f·ωNL′, f ∈ {0.2, 0.25, 0.4, 0.5, 0.6} (0.75 and 0.8 collide at N = 3 and 4) | the motor's load line without the gearbox, N·Ts (output stall torque, ignored the speed) |
| `pwm-voltage` | Vs ∈ {6, 9, 12, 24} V; duty ∈ {25, 50, 75} % | ½×, 2× |
| `pwm-operating-point` | Ts ∈ {10, 20, 50, 100} oz-in; ωNL ∈ {1200, 2400, 3600} rpm; N ∈ {2, 3}; answer D ∈ {50, 60, 70, 75, 80} %; output ω = f·ωNL′, f ∈ {0.2, 0.25, 0.3, 0.4}; load torque = (D − f)·Ts′ | answer ± 10 or 20 percentage points, placed above, around or below it, always within 0–100% |
| `mechanical-power` | T ∈ {0.05, 0.1, 0.2, 0.5} N·m; speed ∈ {600, 1200, 3000, 6000} rpm | T × rpm (forgot to convert to rad/s), T × rpm ÷ 60 (forgot the 2π) |

## Physics function reference

All functions are pure and throw `RangeError` on non-finite or non-positive inputs. They take and return SI units, except the torque–speed functions (`loadLineTorque`, `gearedTorque`, `gearedSpeed`, `pwmForOperatingPoint`), which work in any consistent units. Each one is also listed in `PHYSICS_RULES` ([physics.js:195](physics.js#L195)), 34 rules in all.

| Function | Rule id | Equation | Used by missions | Unit test |
|---|---|---|---|---|
| [`ohmsCurrent(V, R)`](physics.js#L19) | `ohms-current` | I = V ÷ R | `stall-torque` (through `stallTorque`) | [test:9](tests/physics.test.js#L9) |
| [`ohmsVoltage(I, R)`](physics.js#L23) | `ohms-voltage` | V = IR | `series-drop`, `mixed-section-voltage`; builds the givens for `ohms-current`, `ohms-resistance`, `series-current`, `branch-current`, `mixed-current`, `fuse-limit` | [test:10](tests/physics.test.js#L10) |
| [`ohmsResistance(V, I)`](physics.js#L27) | `ohms-resistance` | R = V ÷ I | `led-resistor`, `ohms-resistance` | [test:11](tests/physics.test.js#L11) |
| [`seriesResistance([R…])`](physics.js#L31) | `series-resistance` | Rₜ = ΣR | `series-total`, `mixed-equivalent` | [test:12](tests/physics.test.js#L12) |
| [`parallelResistance([R…])`](physics.js#L36) | `parallel-resistance` | 1/Rₜ = Σ1/R | `parallel-total`, `mixed-equivalent` | [test:13](tests/physics.test.js#L13) |
| [`voltageDividerOutput(Vin, R1, R2)`](physics.js#L42) | `voltage-divider` | Vout = Vin·R₂ ÷ (R₁ + R₂) | `voltage-divider` | [test:14](tests/physics.test.js#L14) |
| [`loopSourceVoltage([drops…])`](physics.js#L49) | `kvl-source` | Vs = Σ drops | `kvl-source` | [test:28](tests/physics.test.js#L28) |
| [`ledSeriesCurrent(Vs, VLED, R)`](physics.js#L54) | `led-series-current` | I = (Vs − VLED) ÷ R; 0 if VLED ≥ Vs | `led-resistor` (grading and the live run) | [test:15](tests/physics.test.js#L15) |
| [`powerFromCurrent(I, R)`](physics.js#L61) | `resistor-power-current` | P = I²R | `power-i2r` | [test:16](tests/physics.test.js#L16) |
| [`powerFromVoltageCurrent(V, I)`](physics.js#L66) | `power-voltage-current` | P = VI | `power-vi` | [test:17](tests/physics.test.js#L17) |
| [`powerFromVoltage(V, R)`](physics.js#L70) | `resistor-power-voltage` | P = V² ÷ R | **none** | [test:18](tests/physics.test.js#L18) |
| [`capacitorCharge(C, V)`](physics.js#L75) | `capacitor-charge` | Q = CV | `capacitor-charge` | [test:19](tests/physics.test.js#L19) |
| [`capacitorEnergy(C, V)`](physics.js#L79) | `capacitor-energy` | E = ½CV² | `capacitor-energy` | [test:20](tests/physics.test.js#L20) |
| [`seriesCapacitance([C…])`](physics.js#L85) | `series-capacitance` | 1/Cₜ = Σ1/C | `series-capacitance`; distractor in `parallel-capacitance` | [test:21](tests/physics.test.js#L21) |
| [`parallelCapacitance([C…])`](physics.js#L90) | `parallel-capacitance` | Cₜ = ΣC | `parallel-capacitance` | [test:22](tests/physics.test.js#L22) |
| [`rcTimeConstant(R, C)`](physics.js#L95) | `rc-time-constant` | τ = RC | `rc-time-constant`; sets t = nτ in `charging-voltage` and `discharging-voltage` | [test:23](tests/physics.test.js#L23) |
| [`capacitorChargingVoltage(Vs, R, C, t)`](physics.js#L100) | `capacitor-charging-voltage` | V = Vs(1 − e^(−t/RC)) | `charging-voltage` | [test:24–25](tests/physics.test.js#L24) |
| [`capacitorDischargingVoltage(V₀, R, C, t)`](physics.js#L107) | `capacitor-discharging-voltage` | V = V₀e^(−t/RC) | `discharging-voltage` | [test:26–27](tests/physics.test.js#L26) |
| [`invertingGainMagnitude(Ri, Rf)`](physics.js#L113) | `inverting-gain` | \|A\| = Rf ÷ Ri | `opamp-gain` | [test:29](tests/physics.test.js#L29) |
| [`transistorBaseCurrent(IC, β)`](physics.js#L117) | `bjt-base-current` | IB = IC ÷ β | `bjt-base` | [test:30](tests/physics.test.js#L30) |
| [`binaryValue(bits)`](physics.js#L121) | `binary-value` | Σ bᵢ·2ⁱ | `binary-value` | [test:31](tests/physics.test.js#L31), throws [test:49](tests/physics.test.js#L49) |
| [`sensorValue(V, sensitivity)`](physics.js#L126) | `sensor-calibration` | reading = V ÷ sensitivity | `sensor-calibration` | [test:32](tests/physics.test.js#L32) |
| [`adcStep(range, bits)`](physics.js#L130) | `adc-step` | Q = range ÷ 2ⁿ (n is 1 to 24) | `adc-step` | [test:33](tests/physics.test.js#L33), throws [test:50](tests/physics.test.js#L50) |
| [`nyquistThreshold(fmax)`](physics.js#L135) | `nyquist-threshold` | 2fmax | `nyquist` | [test:34](tests/physics.test.js#L34) |
| [`pwmAverageVoltage(Vs, duty)`](physics.js#L139) | `pwm-voltage` | Veff = duty × Vs, duty in (0, 1] | `pwm-voltage` | [test:35](tests/physics.test.js#L35) |
| [`motorTorque(Kt, I)`](physics.js#L144) | `motor-torque` | T = Kt·I | `motor-torque`, `stall-torque` (through `stallTorque`) | [test:36](tests/physics.test.js#L36) |
| [`stallTorque(Kt, V, R)`](physics.js#L149) | `stall-torque` | Ts = Kt·V ÷ R | `stall-torque` | [test:38](tests/physics.test.js#L38) |
| [`noLoadSpeed(V, Ke)`](physics.js#L153) | `no-load-speed` | ωNL = V ÷ Ke (rad/s) | `no-load-speed` | [test:39](tests/physics.test.js#L39) |
| [`loadLineTorque(Ts, ωNL, ω)`](physics.js#L158) | `load-line-torque` | T = Ts − (Ts ÷ ωNL)ω, with 0 ≤ ω ≤ ωNL | `torque-at-speed`, `geared-torque` (and its "forgot the gearbox" distractor) | [test:40](tests/physics.test.js#L40) Final Q16b, [test:44](tests/physics.test.js#L44) HW5 4b, throws [test:48](tests/physics.test.js#L48) |
| [`gearedTorque(T, N)`](physics.js#L166) | `geared-torque` | Tout = N·Tin | `geared-torque`, `pwm-operating-point` | [test:41](tests/physics.test.js#L41) Final Q16c |
| [`gearedSpeed(ω, N)`](physics.js#L170) | `geared-speed` | ωout = ωin ÷ N | `geared-torque`, `pwm-operating-point` | [test:42](tests/physics.test.js#L42) Final Q16c |
| [`pwmForOperatingPoint(Ts, ωNL, ω, T)`](physics.js#L176) | `pwm-operating-point` | D = T ÷ Ts + ω ÷ ωNL; above 1 means out of reach | `pwm-operating-point` | [test:43](tests/physics.test.js#L43) Final Q16d, [test:45–46](tests/physics.test.js#L45) HW5 4c–d |
| [`rpmToRadPerSecond(rpm)`](physics.js#L182) | `rpm-to-rad-per-second` | ω = rpm × 2π ÷ 60 | `mechanical-power` | [test:47](tests/physics.test.js#L47) |
| [`mechanicalPower(T, ω)`](physics.js#L186) | `mechanical-power` | P = Tω | `mechanical-power` | [test:47](tests/physics.test.js#L47) slide 10 (0.5 oz-in at 5000 rpm ≈ 1.85 W) |
| [`nearlyEqual(a, b, tol)`](physics.js#L190) | — (helper) | \|a − b\| ≤ tol (default 1e-9) | grading in `game.js`, tests | used throughout |

## What `tests/physics.test.js` checks

Run it with `node tests/physics.test.js`.

1. **Physics unit tests** (lines 9–50): one known-answer check per function. The torque–speed checks (lines 37–47) use the worked answers from Final 2025 Q16, HW5 Q4 and Actuators slide 10. Throw checks cover `loadLineTorque` above no-load speed, `binaryValue('102')` and `adcStep(5, 0)`.
2. **Mission invariants for seeds 1–500** (lines 52–80). For every one of the 76 missions in each campaign:
   - each section is one contiguous block;
   - there is a circuit with a renderable topology (`series` / `parallel` / `mixed`) and at least one component;
   - the 3 choices have distinct values and distinct labels, and include the correct answer;
   - `calculate(correctValue)` equals `target`, and no distractor does.
   - Rendering spot checks: `series-total` draws 3 resistors, `parallel-total` draws 2 parallel branches, and `parallel-capacitance` draws only capacitors.
3. **Reproducibility** (line 82): seed 207 gives the same specs twice.
4. **Variety** (line 87): more than 450 of the 500 seeds give a different campaign.
5. **No position shortcut** (line 89): for **each** mission id, the correct answer is the lowest, the middle and the highest choice at least 25% of the time each, over 1,000 samples (500 seeds × 2 passes). Expected: about 33% each. The same loop checks that every `%` choice is a duty cycle within 0–100%.
6. **Whole-number binary** (line 104): `binary-value` choices are all integers.

## Known gaps

- **Flipped distractors can be outliers.** A one-sided distractor flipped across the answer (c² ÷ x) can land far from the other choices, e.g. 380 mC next to 1.32 mC and 2.64 mC. The same happens when a far-off unit-mistake distractor gets mirrored (e.g. 109,427 rad/s in `no-load-speed`, 1,432 W in `mechanical-power`). Position no longer gives the answer away, but "the odd one out is wrong" sometimes does.
- **`parallel-current` adds the currents inline** (`i1 + i2`) and has no `physics.js` rule, unlike every other mission.
- **`powerFromVoltage` has a unit test but no mission uses it.**
- **Not covered from the Actuators slides:** the maximum-power point (ω = ωNL/2, T = Ts/2), efficiency, and the torque-speed sketches (Final Q16a/c ask you to draw the curves; the game asks for points on them instead).
- Out-of-range throws are tested only for `binaryValue` and `adcStep`. The `requireFinitePositive` guard used by everything else has no direct test.

## Adding a level

1. Add or reuse a pure function in `physics.js`, add it to `PHYSICS_RULES` and the exported object, and add a known-answer assert in the test file.
2. Write a generator in `levels.js` that picks inputs with `pick(rng, […])` and gets the answer from that function. Use `answerMission` unless the game needs to simulate the chosen value (see `ledMission`).
3. Choose two distractors that stand for real mistakes. `unbracket` evens out where the answer lands, whichever side they're on. If the answer must be a whole number, pass `mirror: false` and pick which side the distractors go on with the rng yourself, as `binaryMission` does. The per-mission position test catches you if you forget.
4. Add the generator to a section in `sections`. `missionCount` updates by itself.
5. Run `node tests/physics.test.js`, then update this file's tables.
