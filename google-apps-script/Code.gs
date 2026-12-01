/**
 * CWA (Captain Web App) - Google Apps Script backend
 *
 * Setup:
 * 1. Create a Google Sheet with tabs:
 *    - Users: Name | Password
 *    - Captains: headers listed in CAPTAIN_HEADERS below
 * 2. Extensions → Apps Script → paste this file
 * 3. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the URL into VITE_GOOGLE_SHEET_WEB_APP_URL in .env
 */

var USERS_SHEET = 'Users'
var CAPTAINS_SHEET = 'Captains'

var CAPTAIN_HEADERS = [
  'Name',
  'Phone Number',
  'Pincode',
  'Location',
  'Experience Years',
  'Avg Rides Per Day',
  'Income Period',
  'Income Amount',
  'Other Apps',
  'Commission Other Apps',
  'Happy Earning Per 2KM',
  'Wait Time Per Ride',
  'Biggest Problems',
  'Biggest Problems Other',
  'Work Days Per Week',
  'Hours Per Day',
  'Hardest Passenger Time',
  'Try New Platform',
  'Try New Platform Other',
  'Interest',
  'Description',
  'Submitted At',
  'Submitted By',
]

function doOptions() {
  return corsResponse('')
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || ''
  var ss = SpreadsheetApp.getActiveSpreadsheet()

  if (action === 'verifyUser') {
    var name = String((e.parameter && e.parameter.name) || '').trim()
    var password = String((e.parameter && e.parameter.password) || '')
    if (!name) return jsonResponse({ error: 'Name is required' })
    var result = verifyUserCredentials(ss, name, password)
    if (result.error) return jsonResponse({ error: result.error })
    return jsonResponse({ success: true })
  }

  if (action === 'captains') {
    return jsonResponse({ rows: getCaptainRows(ss) })
  }

  if (action === 'users') {
    return jsonResponse({ rows: getUserNames(ss) })
  }

  return jsonResponse({
    ok: true,
    service: 'CWA',
    actions: ['verifyUser', 'captains', 'users', 'addCaptain'],
  })
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents)
    var ss = SpreadsheetApp.getActiveSpreadsheet()

    if (data.action === 'verifyUser') {
      var name = String(data.name || '').trim()
      var password = String(data.password || '')
      if (!name) return jsonResponse({ error: 'Name is required' })
      var result = verifyUserCredentials(ss, name, password)
      if (result.error) return jsonResponse({ error: result.error })
      return jsonResponse({ success: true })
    }

    if (data.action === 'addCaptain') {
      return jsonResponse(appendCaptain(ss, data.row || {}))
    }

    return jsonResponse({ error: 'Invalid action' })
  } catch (err) {
    return jsonResponse({ error: String(err) })
  }
}

function getCaptainSheet(ss) {
  var sheet = ss.getSheetByName(CAPTAINS_SHEET)
  if (!sheet) {
    sheet = ss.insertSheet(CAPTAINS_SHEET)
    sheet.appendRow(CAPTAIN_HEADERS)
  }
  return sheet
}

function getUsersSheet(ss) {
  return ss.getSheetByName(USERS_SHEET)
}

function getCaptainRows(ss) {
  var sheet = getCaptainSheet(ss)
  var values = sheet.getDataRange().getValues()
  if (!values || values.length < 2) return []

  var headers = values[0].map(function (h) {
    return String(h).trim()
  })
  var rows = []
  for (var i = 1; i < values.length; i++) {
    var obj = {}
    var empty = true
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c]
      if (!key) continue
      var cell = values[i][c]
      if (Object.prototype.toString.call(cell) === '[object Date]' && !isNaN(cell.getTime())) {
        cell = Utilities.formatDate(
          cell,
          Session.getScriptTimeZone() || 'Asia/Kolkata',
          "yyyy-MM-dd'T'HH:mm:ss"
        )
      }
      var str = cell == null ? '' : String(cell)
      obj[key] = str
      if (str.trim()) empty = false
    }
    if (!empty) rows.push(obj)
  }
  return rows
}

function getUserNames(ss) {
  var sheet = getUsersSheet(ss)
  if (!sheet) return []
  var values = sheet.getDataRange().getValues()
  var names = []
  for (var i = 1; i < values.length; i++) {
    var n = String(values[i][0] || '').trim()
    if (n) names.push(n)
  }
  return names
}

/** Build a Google Maps search URL from "lat, lng" text. */
function mapsSearchUrl(location) {
  var trimmed = String(location || '').trim()
  if (!trimmed) return ''
  var match = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/)
  if (!match) return ''
  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(match[1] + ',' + match[2])
  )
}

/** Turn the Location cell into a clickable Maps link (opens app on mobile). */
function applyLocationMapLink(sheet, rowIndex, headers, locationText) {
  var col = headers.indexOf('Location') + 1
  if (col < 1) return
  var text = String(locationText || '').trim()
  var url = mapsSearchUrl(text)
  if (!text || !url) return
  var rich = SpreadsheetApp.newRichTextValue().setText(text).setLinkUrl(url).build()
  sheet.getRange(rowIndex, col).setRichTextValue(rich)
}

function ensureCaptainHeaders(sheet) {
  var headers = CAPTAIN_HEADERS
  var lastCol = Math.max(sheet.getLastColumn(), headers.length)
  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim()
  })
  var needsWrite = false
  for (var i = 0; i < headers.length; i++) {
    if (existing[i] !== headers[i]) {
      needsWrite = true
      break
    }
  }
  if (needsWrite) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
  }
  return headers
}

function appendCaptain(ss, row) {
  var sheet = getCaptainSheet(ss)
  var headers = ensureCaptainHeaders(sheet)

  var tz = Session.getScriptTimeZone() || 'Asia/Kolkata'
  var submittedAt =
    row['Submitted At'] ||
    Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm:ss")

  var values = headers.map(function (h) {
    if (h === 'Submitted At') return submittedAt
    return row[h] == null ? '' : String(row[h])
  })
  sheet.appendRow(values)

  var lastRow = sheet.getLastRow()
  applyLocationMapLink(sheet, lastRow, headers, row['Location'])

  return { success: true, submittedAt: submittedAt }
}

function cellPassword(value) {
  if (value == null || value === '') return ''
  return String(value).trim()
}

function verifyUserCredentials(ss, name, password) {
  var sheet = getUsersSheet(ss)
  if (!sheet) return { error: 'Users sheet not found' }

  var rows = sheet.getDataRange().getValues()
  var nameKey = name.trim().toLowerCase()
  var entered = cellPassword(password)

  if (!entered) return { error: 'Password is required' }

  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === nameKey) {
      var storedPassword = cellPassword(rows[i][1])
      if (!storedPassword) {
        return { error: 'No password set for this user. Ask your admin' }
      }
      if (storedPassword === entered) return { success: true }
      return { error: 'Incorrect password' }
    }
  }
  return { error: 'User not found' }
}

function jsonResponse(obj) {
  return corsResponse(JSON.stringify(obj))
}

function corsResponse(body) {
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON)
}
