#pragma once
#include <Arduino.h>
#include <Wire.h>

struct IMUData {
  int16_t accelX, accelY, accelZ;   // crudo: 16384 = 1 g (rango ±2 g)
  int16_t gyroX, gyroY, gyroZ;      // crudo: 131 = 1 °/s (rango ±250 °/s)
};

class GY6500 {
  private:
    uint8_t _address;
    TwoWire* _wire; // Puntero al bus I2C

    // Lee 2 bytes (alto, bajo) y los junta en un int16_t.
    // Se leen en dos sentencias separadas para garantizar el orden.
    int16_t read16() {
      uint8_t alto = _wire->read();
      uint8_t bajo = _wire->read();
      return (int16_t)((alto << 8) | bajo);
    }

  public:
    // Constructor: por defecto 0x68 y el bus &Wire
    GY6500(uint8_t address = 0x68, TwoWire* wire = &Wire)
      : _address(address), _wire(wire) {}

    // Despierta el sensor. Llama a Wire.begin() ANTES de esto.
    // Devuelve true si el sensor respondió y es un MPU-6500.
    bool begin() {
      _wire->beginTransmission(_address);
      _wire->write(0x6B); // PWR_MGMT_1
      _wire->write(0x00); // 0 = despierta
      if (_wire->endTransmission(true) != 0) return false; // nadie respondió

      return whoAmI() == 0x70;
    }

    // Registro de identificación: 0x70 = MPU-6500, 0x68 = MPU-6050
    uint8_t whoAmI() {
      _wire->beginTransmission(_address);
      _wire->write(0x75); // WHO_AM_I
      _wire->endTransmission(false);
      _wire->requestFrom(_address, (uint8_t)1, (uint8_t)true);
      return _wire->available() ? _wire->read() : 0;
    }

    // Lee los 6 ejes. Devuelve false si la lectura falló.
    bool readValues(IMUData& data) {
      _wire->beginTransmission(_address);
      _wire->write(0x3B); // ACCEL_XOUT_H
      _wire->endTransmission(false);

      _wire->requestFrom(_address, (uint8_t)14, (uint8_t)true);
      if (_wire->available() != 14) return false;

      data.accelX = read16();
      data.accelY = read16();
      data.accelZ = read16();
      read16();               // temperatura (se ignora)
      data.gyroX  = read16();
      data.gyroY  = read16();
      data.gyroZ  = read16();
      return true;
    }
};
