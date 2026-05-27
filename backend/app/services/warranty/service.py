from __future__ import annotations

from datetime import date

from app.schemas.warranty import WarrantyResponse
from app.services.storage.json_store import JsonStore


class WarrantyService:
    def __init__(self) -> None:
        self.store = JsonStore("chargers.json")

    async def validate_serial_number(self, serial_number: str) -> bool:
        rows = await self.store.read()
        return any(row["serial_number"].lower() == serial_number.lower() for row in rows)

    async def check_warranty(self, serial_number: str) -> WarrantyResponse:
        rows = await self.store.read()
        charger = next((row for row in rows if row["serial_number"].lower() == serial_number.lower()), None)
        if not charger:
            return WarrantyResponse(valid=False, serial_number=serial_number, message="Serial number nahi mila. Please verify karke dobara try karo.")

        expiry = date.fromisoformat(charger["warranty_expiry"])
        purchase = date.fromisoformat(charger["purchase_date"])
        active = expiry >= date.today()
        status = "active" if active else "expired"
        message = f"Aapki warranty {expiry.strftime('%d %b %Y')} tak {status} hai."
        return WarrantyResponse(
            valid=True,
            serial_number=charger["serial_number"],
            product_name=charger["product_name"],
            purchase_date=purchase,
            warranty_expiry=expiry,
            warranty_active=active,
            message=message,
        )
