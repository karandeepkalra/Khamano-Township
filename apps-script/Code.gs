/**
 * Google Apps Script Web App for logging plot interactions to "Plot Interaction Logs".
 * Deploy: Extensions -> Apps Script -> Deploy -> New deployment -> Web app (Anyone).
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Plot Interaction Logs') || ss.insertSheet('Plot Interaction Logs');

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Visitor ID',
        'Session ID',
        'Block Name',
        'Plot Number',
        'Plot ID',
        'Event Type',
        'Page URL',
        'Device Type',
        'Event ID',
      ]);
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.visitorId || '',
      data.sessionId || '',
      data.block || '',
      data.plotNumber || '',
      data.plotId || '',
      data.eventType || 'PLOT_CLICKED',
      data.pageUrl || '',
      data.deviceType || '',
      data.eventId || '',
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
