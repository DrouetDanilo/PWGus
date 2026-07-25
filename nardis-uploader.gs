// ============================================================
// Google Apps Script — Nardis Vintage Image Uploader
// Desplegá este script como Web App con acceso "Cualquiera"
// ============================================================

const FOLDER_NAME = "nardis-productos";

function doPost(e) {
  try {
    // Leer el body (viene como text/plain con JSON adentro)
    const raw  = e.postData ? e.postData.contents : '';
    const data = JSON.parse(raw);

    const base64   = data.file;
    const mimeType = data.mimeType;
    const fileName = data.fileName;

    // Obtener o crear la carpeta destino
    const folders = DriveApp.getFoldersByName(FOLDER_NAME);
    const folder  = folders.hasNext()
      ? folders.next()
      : DriveApp.createFolder(FOLDER_NAME);

    // Decodificar y crear el archivo
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64),
      mimeType,
      fileName
    );

    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    const fileId = file.getId();

    // thumbnail?id=... funciona embebida en <img> sin restricciones de hotlink
    const url = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, url, fileId }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "Nardis Uploader activo" }))
    .setMimeType(ContentService.MimeType.JSON);
}
