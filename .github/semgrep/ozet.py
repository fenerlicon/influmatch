"""Semgrep JSON çıktısını GitHub iş özetine çevirir (raporlama modu: hiçbir bulgu işi düşürmez).

Depo herkese açıksa yalnız sayılar yazılır: iş özeti ve günlükleri herkes okuyabilir,
kapatılmamış bir açığın dosya ve satırı orada yayımlanmamalı. Kod parçası hiçbir durumda yazılmaz.

Kullanım: python ozet.py semgrep.json [--ayrintili]
"""
import collections
import json
import sys

SINIR = 100
ONEM = {"ERROR": 0, "WARNING": 1, "INFO": 2}
AD = {"ERROR": "Yüksek", "WARNING": "Orta", "INFO": "Düşük"}


def ozet(veri, ayrintili):
    # Üslup ve performans kuralları gürültü yapar; yalnız güvenlik kategorisi raporlanır.
    bulgular = [b for b in veri.get("results", []) if b["extra"].get("metadata", {}).get("category") == "security"]
    sayi = collections.Counter(b["extra"]["severity"] for b in bulgular)
    satir = ["## Semgrep (raporlama modu)", "", "| Önem | Bulgu |", "|---|---|"]
    satir += [f"| {AD[k]} | {sayi.get(k, 0)} |" for k in ONEM]
    satir += ["", f"Taranan dosya: {len(veri.get('paths', {}).get('scanned', []))} · Tarayıcı hatası: {len(veri.get('errors', []))}"]
    if not ayrintili:
        satir += ["", "Depo herkese açık olduğu için ayrıntı yazılmadı; taramayı yerelde çalıştırın."]
        return "\n".join(satir) + "\n"
    sirali = sorted(bulgular, key=lambda b: (ONEM.get(b["extra"]["severity"], 9), b["path"], b["start"]["line"]))
    satir += ["", "| Önem | Kural | Yer |", "|---|---|---|"]
    for b in sirali[:SINIR]:
        onem = AD.get(b["extra"]["severity"], b["extra"]["severity"])
        satir.append(f"| {onem} | {b['check_id'].split('.')[-1]} | `{b['path']}:{b['start']['line']}` |")
    if len(sirali) > SINIR:
        satir += ["", f"… ve {len(sirali) - SINIR} bulgu daha."]
    return "\n".join(satir) + "\n"


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        sys.stdout.write(ozet(json.load(f), "--ayrintili" in sys.argv[2:]))
