# WEEK 11 – UNIT TESTING, INTEGRATION TESTING, DAN CODE COVERAGE

## 1. Pendahuluan

Pada Week 11, dilakukan pengujian terhadap aplikasi **Caption Keripik Tempe** menggunakan Vitest dan Supertest. Pengujian bertujuan memastikan fitur utama aplikasi berjalan sesuai fungsinya serta menangani kondisi kesalahan dengan baik.

Pengujian difokuskan pada fitur autentikasi pengguna, pembuatan caption menggunakan AI, middleware, dan langganan Free dan Premium.

## 2. Unit Testing

Unit Testing dilakukan untuk menguji bagian-bagian kecil aplikasi secara terpisah. Pengujian menggunakan Vitest dengan mock pada dependency agar proses pengujian tidak bergantung pada database maupun layanan eksternal secara langsung.

Pengujian mencakup:
- Controller autentikasi (login dan register).
- Controller pembuatan caption.
- Controller subscription dan simulasi pembayaran.
- Middleware pemeriksaan kuota.

**Hasil Pengujian:**
- Test Files: 4 passed.
- Tests: 33 passed.
- Seluruh unit test berhasil dijalankan tanpa kegagalan.

![Hasil Unit Testing](dokumentasi/unit-test.png)

## 3. Integration Testing

Integration Testing dilakukan untuk menguji hubungan beberapa komponen aplikasi melalui HTTP request. Pengujian menggunakan Vitest dan Supertest.

Skenario pengujian meliputi:
1. Menolak pembuatan caption jika pengguna belum login.
2. Berhasil membuat caption jika pengguna sudah login.
3. Menolak input caption yang tidak valid.
4. Menangani kegagalan layanan Gemini AI.

**Hasil Pengujian:**
- Test Files: 1 passed.
- Tests: 4 passed.
- Seluruh skenario integration test berhasil.

![Hasil Integration Testing](dokumentasi/integration-test.png)

## 4. Code Coverage

Code Coverage digunakan untuk mengukur seberapa banyak kode program yang telah dijalankan selama proses pengujian.

Pengukuran dilakukan menggunakan Vitest dengan provider V8.

**Hasil Code Coverage:**

| Metrik | Persentase |
|---|---:|
| Statements | 27,04% |
| Branches | 27,61% |
| Functions | 31,14% |
| Lines | 27,21% |

Hasil tersebut menunjukkan bahwa pengujian telah mencakup sebagian kode aplikasi, terutama pada controller dan middleware yang telah diuji.

![Hasil Code Coverage](dokumentasi/coverage.png)

## 5. Kesimpulan

Berdasarkan pengujian yang telah dilakukan, seluruh 37 test berhasil dijalankan, terdiri dari 33 unit test dan 4 integration test.

Pengujian menunjukkan bahwa fitur autentikasi, pembuatan caption AI, pemeriksaan kuota, dan subscription dapat diuji sesuai skenario yang telah ditentukan. Code Coverage juga memberikan gambaran mengenai bagian kode yang sudah maupun belum tercakup dalam pengujian.

Dengan demikian, proses Unit Testing, Integration Testing, dan pengukuran Code Coverage pada aplikasi Caption Keripik Tempe telah dilaksanakan menggunakan Vitest dan Supertest.