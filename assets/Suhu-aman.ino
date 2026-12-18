#include "DHT.h"
#include "WiFi.h"
#include "HTTPClient.h"

// Konfigurasi WiFi
const char* ssid = "NAMA_WIFI_ANDA";
const char* pass = "PASSWORD_WIFI_ANDA";

// Konfigurasi IP statis
IPAddress local_IP(192, 168, 141, 150);
IPAddress gateway(192, 168, 141, 1);
IPAddress subnet(255, 255, 255, 0);

// Host atau server lokal
const char* host = "192.168.141.207";

// Pin untuk sensor kelembaban tanah
const int SensorPin = 34;
int soilMoistureValue = 0;
int soilmoisturepercent = 0;

// Definisi untuk DHT11
#define PIN_DHT 4
#define TIPE_DHT DHT11
DHT dht(PIN_DHT, TIPE_DHT);

unsigned long lastSendTime = 0; // Untuk mengatur pengiriman data
const unsigned long sendInterval = 20000; // Interval pengiriman dalam ms

void setup() {
  Serial.begin(9600);
  Serial.println("Menginisialisasi ESP32...");

  // Konfigurasi IP statis
  if (!WiFi.config(local_IP, gateway, subnet)) {
    Serial.println("Gagal mengonfigurasi IP statis.");
    while (true); // Berhenti jika konfigurasi gagal
  }

  // Koneksi ke WiFi
  connectToWiFi();

  // Inisialisasi sensor DHT
  dht.begin();
}

void connectToWiFi() {
  WiFi.begin(ssid, pass);
  Serial.print("Menghubungkan ke WiFi: ");
  Serial.println(ssid);

  int wifiRetryCount = 0;
  while (WiFi.status() != WL_CONNECTED && wifiRetryCount < 20) {
    Serial.print(".");
    delay(1000);
    wifiRetryCount++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Terhubung!");
    Serial.print("Alamat IP ESP32: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal Strength (RSSI): ");
    Serial.println(WiFi.RSSI());
  } else {
    Serial.println("\nGagal terhubung ke WiFi.");
    while (true); // Berhenti jika WiFi gagal
  }
}

int readSoilMoisture() {
  soilMoistureValue = analogRead(SensorPin);
  soilmoisturepercent = map(soilMoistureValue, 4095, 0, 0, 100);
  return soilmoisturepercent;
}

void sendDataToServer(float suhu, int kelembaban) {
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;

    String url = "http://" + String(host) + "/SPakar/kirimdata.php?suhu=" + String(suhu) +
                 "&kelembaban=" + String(kelembaban);

    Serial.println("Mengirim data ke server...");
    Serial.println("URL: " + url);

    http.begin(client, url);

    int httpResponseCode = http.GET();

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Respons dari Server: " + response);
    } else {
      Serial.println("Gagal mengirim data ke server.");
      Serial.println("Kode Kesalahan HTTP: " + String(httpResponseCode));
    }

    http.end();
  } else {
    Serial.println("WiFi tidak terhubung, tidak dapat mengirim data.");
  }
}

void loop() {
  unsigned long currentTime = millis();

  if (currentTime - lastSendTime >= sendInterval) {
    lastSendTime = currentTime;

    float suhu = dht.readTemperature();
    if (isnan(suhu)) {
      Serial.println("Gagal membaca data dari sensor DHT11.");
      return;
    }

    int kelembaban = readSoilMoisture();

    // Tampilkan data di Serial Monitor
    Serial.println("Suhu: " + String(suhu) + " °C");
    Serial.println("Presentase Kelembaban Tanah: " + String(kelembaban) + " %");

    // Kirim data ke server
    sendDataToServer(suhu, kelembaban);
  }
}
