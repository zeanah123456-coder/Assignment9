const http = require("http");

function request(path, method, data, token) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const options = {
      hostname: "localhost",
      port: 3000,
      path: path,
      method: method,
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body)
      }
    };
    if (token) {
      options.headers["Authorization"] = "Bearer " + token;
    }
    const req = http.request(options, function (res) {
      let responseData = "";
      res.on("data", function (chunk) {
        responseData += chunk;
      });
      res.on("end", function () {
        resolve(JSON.parse(responseData));
      });
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const email = "quicktest1783976341245@example.com";
  const otp = "783330";
  const password = "123456";

  console.log("STEP 2: Verify OTP");
  const verifyRes = await request("/users/verify-otp", "POST", {
    email: email,
    otp: otp
  });
  console.log(verifyRes);

  console.log("STEP 3: Login");
  const loginRes = await request("/users/login", "POST", {
    email: email,
    password: password
  });
  console.log(loginRes);
  const token = loginRes.token;

  console.log("STEP 4: Send secret message");
  const secretText = "Hello! This is a secret message.";
  const sendRes = await request("/users/send-secret", "POST", {
    email: email,
    message: secretText
  });
  console.log(sendRes);

  console.log("STEP 5: Read secret message");
  const readRes = await request(
    "/users/read-secret",
    "POST",
    { encryptedMessage: sendRes.encryptedMessage },
    token
  );
  console.log(readRes);

  console.log("RESULT");
  console.log("Original: " + secretText);
  console.log("Decrypted: " + readRes.decryptedMessage);
}

main();