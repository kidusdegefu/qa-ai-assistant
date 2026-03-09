const SDK = window.SDK;

if (!SDK) {
  document.getElementById("output").innerText =
    "Error: Azure DevOps Extension SDK failed to load. Make sure SDK.min.js is present in the extension directory.";
  throw new Error("window.SDK is not defined.");
}

SDK.init({ loaded: false });

// Register contribution
SDK.register("qa-ai-panel", {
  onLoaded: function () {},
  onUnloaded: function () {},
  onSaved: function () {},
  onReset: function () {},
  onRefreshed: function () {}
});

SDK.ready().then(() => {

  SDK.notifyLoadSucceeded();

  const btn = document.getElementById("generateBtn");
  const output = document.getElementById("output");
  const loading = document.getElementById("loadingContainer");
  const loadingText = document.getElementById("loadingText");

  btn.disabled = false;

  btn.addEventListener("click", async () => {

    btn.disabled = true;

    output.innerText = "";
    loading.style.display = "block";

    try {

      loadingText.innerText = "Reading PBI details...";

      const workItemService = await SDK.getService(
        "ms.vss-work-web.work-item-form"
      );

      const [title, description, acceptance] = await Promise.all([
        workItemService.getFieldValue("System.Title"),
        workItemService.getFieldValue("System.Description"),
        workItemService.getFieldValue("Microsoft.VSTS.Common.AcceptanceCriteria"),
      ]);

      loadingText.innerText = "Generating test scenarios...";

      const response = await fetch(
        "https://ai-test-scenario-func-bwdgczb2byhbe3f6.eastus-01.azurewebsites.net/api/generateTests",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description, acceptance }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      loadingText.innerText = "Finalizing results...";

      const data = await response.json();

      output.innerText = data.tests;

    } catch (err) {

      output.innerText = `Error: ${err.message}`;

    } finally {

      loading.style.display = "none";
      btn.disabled = false;

    }
  });

});