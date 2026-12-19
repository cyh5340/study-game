/**
 * Deterministic DC-circuit functions.
 *
 * Every function is pure: the same numeric inputs always produce the same
 * numeric output. No random values, network calls, AI, or mutable state belong
 * in this file. Values use SI base units: volts, amperes, ohms, watts, farads,
 * coulombs, joules, and seconds.
 */
(function (root) {
  'use strict';

  function requireFinitePositive(name, value) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError(`${name} must be a finite number greater than zero.`);
    }
    return value;
  }

  function ohmsCurrent(voltage, resistance) {
    return requireFinitePositive('voltage', voltage) / requireFinitePositive('resistance', resistance);
  }

  function ohmsVoltage(current, resistance) {
    return requireFinitePositive('current', current) * requireFinitePositive('resistance', resistance);
  }

  function ohmsResistance(voltage, current) {
    return requireFinitePositive('voltage', voltage) / requireFinitePositive('current', current);
  }

  function seriesResistance(resistances) {
    if (!Array.isArray(resistances) || resistances.length === 0) throw new RangeError('resistances must be a non-empty array.');
    return resistances.reduce((total, resistance) => total + requireFinitePositive('resistance', resistance), 0);
  }

  function parallelResistance(resistances) {
    if (!Array.isArray(resistances) || resistances.length < 2) throw new RangeError('parallel resistance needs at least two branches.');
    const conductance = resistances.reduce((total, resistance) => total + 1 / requireFinitePositive('resistance', resistance), 0);
    return 1 / conductance;
  }

  function voltageDividerOutput(inputVoltage, topResistance, bottomResistance) {
    const vin = requireFinitePositive('inputVoltage', inputVoltage);
    const r1 = requireFinitePositive('topResistance', topResistance);
    const r2 = requireFinitePositive('bottomResistance', bottomResistance);
    return vin * r2 / (r1 + r2);
  }

  function loopSourceVoltage(drops) {
    if (!Array.isArray(drops) || drops.length < 2) throw new RangeError('drops must contain at least two voltage drops.');
    return drops.reduce((total, drop) => total + requireFinitePositive('drop', drop), 0);
  }

  function ledSeriesCurrent(supplyVoltage, ledDrop, resistance) {
    const supply = requireFinitePositive('supplyVoltage', supplyVoltage);
    const drop = requireFinitePositive('ledDrop', ledDrop);
    if (drop >= supply) return 0;
    return (supply - drop) / requireFinitePositive('resistance', resistance);
  }

  function powerFromCurrent(current, resistance) {
    const amps = requireFinitePositive('current', current);
    return amps * amps * requireFinitePositive('resistance', resistance);
  }

  function powerFromVoltageCurrent(voltage, current) {
    return requireFinitePositive('voltage', voltage) * requireFinitePositive('current', current);
  }

  function powerFromVoltage(voltage, resistance) {
    const volts = requireFinitePositive('voltage', voltage);
    return volts * volts / requireFinitePositive('resistance', resistance);
  }

  function capacitorCharge(capacitance, voltage) {
    return requireFinitePositive('capacitance', capacitance) * requireFinitePositive('voltage', voltage);
  }

  function capacitorEnergy(capacitance, voltage) {
    const volts = requireFinitePositive('voltage', voltage);
    return 0.5 * requireFinitePositive('capacitance', capacitance) * volts * volts;
  }

  // Capacitors combine the opposite way to resistors.
  function seriesCapacitance(capacitances) {
    if (!Array.isArray(capacitances) || capacitances.length < 2) throw new RangeError('series capacitance needs at least two capacitors.');
    return 1 / capacitances.reduce((total, capacitance) => total + 1 / requireFinitePositive('capacitance', capacitance), 0);
  }

  function parallelCapacitance(capacitances) {
    if (!Array.isArray(capacitances) || capacitances.length === 0) throw new RangeError('capacitances must be a non-empty array.');
    return capacitances.reduce((total, capacitance) => total + requireFinitePositive('capacitance', capacitance), 0);
  }

  function rcTimeConstant(resistance, capacitance) {
    return requireFinitePositive('resistance', resistance) * requireFinitePositive('capacitance', capacitance);
  }

  // Voltage on an initially empty capacitor t seconds after connecting it through R.
  function capacitorChargingVoltage(supplyVoltage, resistance, capacitance, time) {
    const tau = rcTimeConstant(resistance, capacitance);
    if (!Number.isFinite(time) || time < 0) throw new RangeError('time must be a finite number of zero or more.');
    return requireFinitePositive('supplyVoltage', supplyVoltage) * (1 - Math.exp(-time / tau));
  }

  // Voltage left on a capacitor charged to V₀, t seconds after it starts discharging through R.
  function capacitorDischargingVoltage(initialVoltage, resistance, capacitance, time) {
    const tau = rcTimeConstant(resistance, capacitance);
    if (!Number.isFinite(time) || time < 0) throw new RangeError('time must be a finite number of zero or more.');
    return requireFinitePositive('initialVoltage', initialVoltage) * Math.exp(-time / tau);
  }

  function invertingGainMagnitude(inputResistance, feedbackResistance) {
    return requireFinitePositive('feedbackResistance', feedbackResistance) / requireFinitePositive('inputResistance', inputResistance);
  }

  function transistorBaseCurrent(collectorCurrent, gain) {
    return requireFinitePositive('collectorCurrent', collectorCurrent) / requireFinitePositive('gain', gain);
  }

  function binaryValue(bits) {
    if (typeof bits !== 'string' || !/^[01]+$/.test(bits)) throw new RangeError('bits must be a non-empty binary string.');
    return Number.parseInt(bits, 2);
  }

  function sensorValue(voltage, sensitivity) {
    return requireFinitePositive('voltage', voltage) / requireFinitePositive('sensitivity', sensitivity);
  }

  function adcStep(voltageRange, bits) {
    if (!Number.isInteger(bits) || bits < 1 || bits > 24) throw new RangeError('bits must be an integer from 1 to 24.');
    return requireFinitePositive('voltageRange', voltageRange) / (2 ** bits);
  }

  function nyquistThreshold(maxFrequency) {
    return 2 * requireFinitePositive('maxFrequency', maxFrequency);
  }

  function pwmAverageVoltage(supplyVoltage, dutyCycle) {
    if (!Number.isFinite(dutyCycle) || dutyCycle <= 0 || dutyCycle > 1) throw new RangeError('dutyCycle must be in (0, 1].');
    return requireFinitePositive('supplyVoltage', supplyVoltage) * dutyCycle;
  }

  function motorTorque(torqueConstant, current) {
    return requireFinitePositive('torqueConstant', torqueConstant) * requireFinitePositive('current', current);
  }

  // DC motor steady state (Actuators slides 8–10). Kt and Ke are numerically equal in SI units.
  function stallTorque(torqueConstant, voltage, resistance) {
    return motorTorque(torqueConstant, ohmsCurrent(voltage, resistance));
  }

  function noLoadSpeed(voltage, backEmfConstant) {
    return requireFinitePositive('voltage', voltage) / requireFinitePositive('backEmfConstant', backEmfConstant);
  }

  // Linear torque-speed (load) line: T = Ts − (Ts/ωNL)ω. Any consistent units; the course uses oz-in and rpm.
  function loadLineTorque(stallTorqueValue, noLoadSpeedValue, speed) {
    const ts = requireFinitePositive('stallTorque', stallTorqueValue);
    const nl = requireFinitePositive('noLoadSpeed', noLoadSpeedValue);
    if (!Number.isFinite(speed) || speed < 0 || speed > nl) throw new RangeError('speed must be from 0 to the no-load speed.');
    return ts - (ts / nl) * speed;
  }

  // Ideal N:1 reduction gearbox: N times the torque, 1/N the speed.
  function gearedTorque(torque, ratio) {
    return requireFinitePositive('torque', torque) * requireFinitePositive('ratio', ratio);
  }

  function gearedSpeed(speed, ratio) {
    return requireFinitePositive('speed', speed) / requireFinitePositive('ratio', ratio);
  }

  // PWM duty D scales Ts and ωNL by D but keeps the slope, so T = D·Ts − (Ts/ωNL)ω gives D = T/Ts + ω/ωNL.
  // A result above 1 means the operating point is out of reach at this supply voltage.
  function pwmForOperatingPoint(stallTorqueValue, noLoadSpeedValue, speed, torque) {
    const ts = requireFinitePositive('stallTorque', stallTorqueValue);
    const nl = requireFinitePositive('noLoadSpeed', noLoadSpeedValue);
    return requireFinitePositive('torque', torque) / ts + requireFinitePositive('speed', speed) / nl;
  }

  function rpmToRadPerSecond(rpm) {
    return requireFinitePositive('rpm', rpm) * 2 * Math.PI / 60;
  }

  function mechanicalPower(torque, angularSpeed) {
    return requireFinitePositive('torque', torque) * requireFinitePositive('angularSpeed', angularSpeed);
  }

  function nearlyEqual(actual, expected, tolerance) {
    const limit = tolerance === undefined ? 1e-9 : Math.abs(tolerance);
    return Math.abs(actual - expected) <= limit;
  }

  const PHYSICS_RULES = Object.freeze([
    Object.freeze({ id: 'ohms-current', equation: 'I = V ÷ R', calculate: ohmsCurrent }),
    Object.freeze({ id: 'ohms-voltage', equation: 'V = I × R', calculate: ohmsVoltage }),
    Object.freeze({ id: 'ohms-resistance', equation: 'R = V ÷ I', calculate: ohmsResistance }),
    Object.freeze({ id: 'series-resistance', equation: 'Rₜ = R₁ + R₂ + …', calculate: seriesResistance }),
    Object.freeze({ id: 'parallel-resistance', equation: '1/Rₜ = 1/R₁ + 1/R₂ + …', calculate: parallelResistance }),
    Object.freeze({ id: 'voltage-divider', equation: 'Vout = Vin × R₂ ÷ (R₁ + R₂)', calculate: voltageDividerOutput }),
    Object.freeze({ id: 'kvl-source', equation: 'Vs = sum of voltage drops', calculate: loopSourceVoltage }),
    Object.freeze({ id: 'led-series-current', equation: 'I = (Vs − VLED) ÷ R', calculate: ledSeriesCurrent }),
    Object.freeze({ id: 'resistor-power-current', equation: 'P = I²R', calculate: powerFromCurrent }),
    Object.freeze({ id: 'power-voltage-current', equation: 'P = VI', calculate: powerFromVoltageCurrent }),
    Object.freeze({ id: 'resistor-power-voltage', equation: 'P = V² ÷ R', calculate: powerFromVoltage }),
    Object.freeze({ id: 'capacitor-charge', equation: 'Q = CV', calculate: capacitorCharge }),
    Object.freeze({ id: 'capacitor-energy', equation: 'E = ½CV²', calculate: capacitorEnergy }),
    Object.freeze({ id: 'series-capacitance', equation: '1/Cₜ = 1/C₁ + 1/C₂ + …', calculate: seriesCapacitance }),
    Object.freeze({ id: 'parallel-capacitance', equation: 'Cₜ = C₁ + C₂ + …', calculate: parallelCapacitance }),
    Object.freeze({ id: 'rc-time-constant', equation: 'τ = RC', calculate: rcTimeConstant }),
    Object.freeze({ id: 'capacitor-charging-voltage', equation: 'V = V₀(1 − e^(−t/RC))', calculate: capacitorChargingVoltage }),
    Object.freeze({ id: 'capacitor-discharging-voltage', equation: 'V = V₀e^(−t/RC)', calculate: capacitorDischargingVoltage }),
    Object.freeze({ id: 'inverting-gain', equation: '|A| = Rf ÷ Ri', calculate: invertingGainMagnitude }),
    Object.freeze({ id: 'bjt-base-current', equation: 'IB = IC ÷ β', calculate: transistorBaseCurrent }),
    Object.freeze({ id: 'binary-value', equation: 'value = sum of place values', calculate: binaryValue }),
    Object.freeze({ id: 'sensor-calibration', equation: 'reading = V ÷ sensitivity', calculate: sensorValue }),
    Object.freeze({ id: 'adc-step', equation: 'Q = Vrange ÷ 2ⁿ', calculate: adcStep }),
    Object.freeze({ id: 'nyquist-threshold', equation: 'fs > 2fmax', calculate: nyquistThreshold }),
    Object.freeze({ id: 'pwm-voltage', equation: 'Veff = duty × Vs', calculate: pwmAverageVoltage }),
    Object.freeze({ id: 'motor-torque', equation: 'T = Kt I', calculate: motorTorque }),
    Object.freeze({ id: 'stall-torque', equation: 'Ts = Kt V ÷ R', calculate: stallTorque }),
    Object.freeze({ id: 'no-load-speed', equation: 'ωNL = V ÷ Ke', calculate: noLoadSpeed }),
    Object.freeze({ id: 'load-line-torque', equation: 'T = Ts − (Ts ÷ ωNL)ω', calculate: loadLineTorque }),
    Object.freeze({ id: 'geared-torque', equation: 'Tout = N × Tin', calculate: gearedTorque }),
    Object.freeze({ id: 'geared-speed', equation: 'ωout = ωin ÷ N', calculate: gearedSpeed }),
    Object.freeze({ id: 'pwm-operating-point', equation: 'D = T ÷ Ts + ω ÷ ωNL', calculate: pwmForOperatingPoint }),
    Object.freeze({ id: 'rpm-to-rad-per-second', equation: 'ω = rpm × 2π ÷ 60', calculate: rpmToRadPerSecond }),
    Object.freeze({ id: 'mechanical-power', equation: 'P = Tω', calculate: mechanicalPower })
  ]);

  root.CircuitPhysics = Object.freeze({
    PHYSICS_RULES,
    ohmsCurrent,
    ohmsVoltage,
    ohmsResistance,
    seriesResistance,
    parallelResistance,
    voltageDividerOutput,
    loopSourceVoltage,
    ledSeriesCurrent,
    powerFromCurrent,
    powerFromVoltageCurrent,
    powerFromVoltage,
    capacitorCharge,
    capacitorEnergy,
    seriesCapacitance,
    parallelCapacitance,
    rcTimeConstant,
    capacitorChargingVoltage,
    capacitorDischargingVoltage,
    invertingGainMagnitude,
    transistorBaseCurrent,
    binaryValue,
    sensorValue,
    adcStep,
    nyquistThreshold,
    pwmAverageVoltage,
    motorTorque,
    stallTorque,
    noLoadSpeed,
    loadLineTorque,
    gearedTorque,
    gearedSpeed,
    pwmForOperatingPoint,
    rpmToRadPerSecond,
    mechanicalPower,
    nearlyEqual
  });
})(typeof window !== 'undefined' ? window : globalThis);
