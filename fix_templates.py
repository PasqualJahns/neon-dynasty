path = 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix template literals in style objects
content = content.replace("left: `${b.x}%`,", "left: b.x + '%',")
content = content.replace("top: `${b.y}%`,", "top: b.y + '%',")
content = content.replace("transform: `translate(${mousePos.x * -4}px, ${mousePos.y * -4}px) translate(-50%, -50%)`,", "transform: 'translate(' + (mousePos.x * -4) + 'px, ' + (mousePos.y * -4) + 'px) translate(-50%, -50%)',")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done')