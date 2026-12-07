
const API_BASE_URL = "https://dummyjson.com";

async function proxyRequest(request, context) {
  try {
    const { path } = await context.params;
    const pathname = path.join("/");
    const incomingUrl = new URL(request.url);

    const targetUrl =
      `${API_BASE_URL}/${pathname}${incomingUrl.search}`;

    const headers = {};

    const contentType = request.headers.get("content-type");

    if (contentType) {
      headers["Content-Type"] = contentType;
    }

    const options = {
      method: request.method,
      headers,
      cache: "no-store",
    };

    if (!["GET", "HEAD"].includes(request.method)) {
      options.body = await request.text();
    }

    const response = await fetch(targetUrl, options);
    const data = await response.text();

    return new Response(data, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ||
          "application/json",
      },
    });
  } catch (error) {
    console.error("Recipe API Proxy Error:", error);

    return Response.json(
      { message: "Unable to connect to the recipe API." },
      { status: 502 }
    );
  }
}

export {
  proxyRequest as GET,
  proxyRequest as POST,
  proxyRequest as PUT,
  proxyRequest as PATCH,
  proxyRequest as DELETE,
};
