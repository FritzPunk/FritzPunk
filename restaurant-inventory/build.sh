#!/bin/bash
# Build a single HTML file with embedded CSS and JS

CSS=$(cat styles.css)
JS=$(cat app.js)

cat > dist.html << EOF
<!DOCTYPE html>
<html lang="en">
$(grep -A1000 '<head>' index.html | grep -B1000 '</head>' | sed '/<link rel="stylesheet" href="styles.css">/d')
<style>
$CSS
</style>
</head>
$(grep -A1000 '<body>' index.html | grep -B1000 '</body>' | sed '/<script src="app.js"><\/script>/d')
<script>
$JS
</script>
</body>
</html>
EOF
echo "Built dist.html"
