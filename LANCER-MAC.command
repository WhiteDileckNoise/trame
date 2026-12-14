#!/bin/zsh

cd "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

pause_before_exit() {
  echo ""
  read "?Appuie sur Entree pour fermer cette fenetre."
}

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js est necessaire pour lancer l outil."
  echo "Telechargement : https://nodejs.org/fr/download"
  pause_before_exit
  exit 1
fi

echo "Demarrage du serveur de presentation..."
node server.js &
SERVER_PID=$!
SERVER_READY=0

for attempt in {1..80}; do
  if curl -fsS "http://127.0.0.1:4173/index.html" >/dev/null 2>&1; then
    SERVER_READY=1
    break
  fi

  if ! kill -0 "$SERVER_PID" >/dev/null 2>&1; then
    break
  fi

  sleep 0.25
done

if (( SERVER_READY )); then
  echo "Serveur pret : http://127.0.0.1:4173/index.html"
  open "http://127.0.0.1:4173/index.html"
  echo "Garde cette fenetre ouverte pendant l utilisation de l outil."

  if kill -0 "$SERVER_PID" >/dev/null 2>&1; then
    wait "$SERVER_PID"
  fi
  exit 0
fi

echo ""
echo "Le serveur n a pas pu demarrer."
echo "Lis le message affiche ci-dessus, puis transmets-le a l enseignant."
if kill -0 "$SERVER_PID" >/dev/null 2>&1; then
  kill "$SERVER_PID" >/dev/null 2>&1
fi
wait "$SERVER_PID" >/dev/null 2>&1
pause_before_exit
exit 1

