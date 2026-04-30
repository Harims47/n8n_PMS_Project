import httpx
import logging

logger = logging.getLogger(__name__)

async def call_n8n_webhook(url: str, payload: dict):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=10.0)
            response.raise_for_status()
            logger.info(f"Successfully called n8n webhook: {url}")
    except httpx.HTTPError as e:
        logger.error(f"Error calling n8n webhook {url}: {e}")

async def call_n8n_webhook_file(url: str, file_path: str, project_id: str, project_name: str, subfolder_gdrive_id: str, subfolder_name: str, full_subfolder_path: str, action: str):
    import os
    try:
        async with httpx.AsyncClient() as client:
            with open(file_path, "rb") as f:
                files = {
                    "file": (os.path.basename(file_path), f),  # 👈 Sending with exact field name "file"
                }

                data = {
                    "action": action,
                    "projectId": project_id,
                    "projectName": project_name,
                    "gdriveFolderId": subfolder_gdrive_id or "",
                    "subfolderName": subfolder_name,
                    "fullSubfolderPath": full_subfolder_path
                }

                response = await client.post(
                    url,
                    files=files,   # 👈 THIS sends binary
                    data=data,     # 👈 normal fields
                    timeout=10.0
                )

                response.raise_for_status()
                logger.info(f"Successfully called n8n webhook: {url}")

    except httpx.HTTPError as e:
        logger.error(f"Error calling n8n webhook {url}: {e}")