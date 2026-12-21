use serde::Serialize;
use wasm_bindgen::JsValue;
use worker::*;

pub fn json_response<T: Serialize>(data: &T, status: u16) -> Result<Response> {
    let mut resp = Response::from_json(data)?;
    resp = resp.with_status(status);
    let headers = resp.headers_mut();
    headers.set("Cache-Control", "no-store")?;
    Ok(resp)
}

pub fn json_error(status: u16, code: &str, message: &str) -> Result<Response> {
    json_response(
        &serde_json::json!({
            "error": {
                "code": code,
                "message": message
            }
        }),
        status,
    )
}

pub fn opt_str_to_js(value: &Option<String>) -> JsValue {
    match value {
        Some(v) if !v.trim().is_empty() => JsValue::from_str(v.trim()),
        _ => JsValue::NULL,
    }
}

pub fn slugify(input: &str) -> String {
    let mut slug = String::with_capacity(input.len());
    let mut prev_dash = false;

    for ch in input.trim().to_lowercase().chars() {
        if ch.is_ascii_alphanumeric() {
            slug.push(ch);
            prev_dash = false;
        } else if (ch.is_whitespace() || ch == '-' || ch == '_') && !prev_dash && !slug.is_empty() {
            slug.push('-');
            prev_dash = true;
        }
    }

    slug.trim_end_matches('-').to_string()
}

pub fn sanitize_filename(name: &str) -> String {
    let mut out = String::with_capacity(name.len());
    for ch in name.trim().to_lowercase().chars() {
        if ch.is_ascii_alphanumeric() || ch == '.' || ch == '-' || ch == '_' {
            out.push(ch);
        } else if ch.is_whitespace() {
            out.push('-');
        }
    }
    if out.is_empty() {
        "upload.bin".to_string()
    } else {
        out
    }
}

/// Mengembalikan tanggal hari ini dalam zona waktu WIB (UTC+7) berformat YYYY-MM-DD.
pub fn today_wib_date() -> String {
    let now_ms = Date::now().as_millis();
    let wib_ms = now_ms + (7 * 60 * 60 * 1000);
    let wib_secs = (wib_ms / 1000) as i64;
    let days = wib_secs.div_euclid(86_400);
    let (year, month, day) = civil_from_days(days);
    format!("{:04}-{:02}-{:02}", year, month, day)
}

/// Konversi hari sejak Unix epoch (1970-01-01) ke tanggal kalender Gregorian (Howard Hinnant algorithm).
fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = (z - era * 146_097) as u64;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365;
    let y = yoe as i64 + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = if m <= 2 { y + 1 } else { y };
    (year, m as u32, d as u32)
}

/// Validasi akses admin via Cloudflare Access (Zero Trust), Basic Auth admin, atau ALLOW_DEV_ADMIN.
pub fn require_admin_access(req: &Request, env: &Env) -> std::result::Result<String, Response> {
    if let Ok(Some(email)) = req.headers().get("Cf-Access-Authenticated-User-Email") {
        let trimmed = email.trim();
        if !trimmed.is_empty() {
            return Ok(trimmed.to_string());
        }
    }

    if let Ok(Some(auth_header)) = req.headers().get("Authorization") {
        let expected_user = env
            .var("ADMIN_USERNAME")
            .map(|v| v.to_string())
            .unwrap_or_else(|_| "Gendigital".to_string());
        let expected_pass = env
            .var("ADMIN_PASSWORD")
            .map(|v| v.to_string())
            .unwrap_or_else(|_| "logingendigital!".to_string());
        let expected_header = format!(
            "Basic {}",
            base64_encode(format!("{}:{}", expected_user, expected_pass).as_bytes())
        );
        if auth_header.trim() == expected_header {
            return Ok(expected_user);
        }
    }

    let allow_dev = env
        .var("ALLOW_DEV_ADMIN")
        .map(|v| v.to_string().eq_ignore_ascii_case("true"))
        .unwrap_or(false);

    if allow_dev {
        return Ok("dev-local@gendigital.id".to_string());
    }

    Err(json_error(
        401,
        "UNAUTHORIZED",
        "Akses admin memerlukan login admin atau autentikasi Cloudflare Access.",
    )
    .unwrap_or_else(|_| Response::error("Unauthorized", 401).unwrap()))
}

fn base64_encode(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(input.len().div_ceil(3) * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 63) as usize] as char);
        out.push(TABLE[((n >> 12) & 63) as usize] as char);
        out.push(if chunk.len() > 1 {
            TABLE[((n >> 6) & 63) as usize] as char
        } else {
            '='
        });
        out.push(if chunk.len() > 2 {
            TABLE[(n & 63) as usize] as char
        } else {
            '='
        });
    }
    out
}

pub fn url_encode(input: &str) -> String {
    let mut encoded = String::with_capacity(input.len());
    for byte in input.as_bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                encoded.push(*byte as char);
            }
            b' ' => encoded.push_str("%20"),
            b'\n' => encoded.push_str("%0A"),
            _ => encoded.push_str(&format!("%{:02X}", byte)),
        }
    }
    encoded
}
