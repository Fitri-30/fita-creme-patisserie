<?php
// Skrip Backend PHP untuk Integrasi Server Lokal (XAMPP) ke Google Spreadsheet
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $webhook_url = "https://script.google.com/macros/s/AKfycbwb6Kwtt2FroEcBKnzOt8yzVpVIVLSrgxnHMF2FWyj-bpFwsX4hXehN4sVQ50Jv34Akiw/exec";

    $data = [
        "nama" => htmlspecialchars($_POST["nama"] ?? ""),
        "whatsapp" => htmlspecialchars($_POST["whatsapp"] ?? ""),
        "jenis_buket" => htmlspecialchars($_POST["jenis_buket"] ?? ""),
        "ukuran" => htmlspecialchars($_POST["ukuran"] ?? ""),
        "tambahan" => (int)($_POST["tambahan"] ?? 0),
        "wrapping" => htmlspecialchars($_POST["wrapping"] ?? ""),
        "tanggal_ambil" => htmlspecialchars($_POST["tanggal_ambil"] ?? ""),
        "ucapan" => htmlspecialchars($_POST["ucapan"] ?? "-"),
        "total_harga" => htmlspecialchars($_POST["total_harga"] ?? "Rp 0")
    ];

    $ch = curl_init($webhook_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
    $response = curl_exec($ch);
    curl_close($ch);

    header("Location: antrean.html");
    exit;
}
?>