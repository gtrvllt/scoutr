# Photos Scoutr Approved

Pour toute création ou modification d’une méta avec `scoutr === true`, utiliser **WebP avec perte, qualité 95**. Conserver les dimensions du cadrage choisi. Les photos communautaires gardent leur format.

## Source obligatoire

Privilégier **Mapillary**. Depuis le 29 décembre, Gautier autorise aussi d’autres sources de photographies authentiques à licence de réutilisation explicite (p. ex. Panoramax, Wikimedia Commons, Geograph), si l’indice est pertinent et la photo suffisamment nette. Privilégier le téléchargement officiel du cliché original. Une capture propre du point de vue Mapillary est acceptable si elle montre mieux l’indice. Exclure les éléments d’interface, les flèches de navigation et la mini-carte. Ne pas utiliser les captures de GeoGuessr ou des sites d’entraînement concurrents ; privilégier des clichés originaux indépendants. Ne pas récupérer de nouvelles images Google Street View lorsque les droits de republication ne sont pas établis. Si aucun cliché sous licence adéquate ne convient, laisser la fiche en attente ou conserver sa photo existante.

Exception ponctuelle, à la demande explicite de Gautier le 29 décembre : IS-01, « Yellow roadside bollards », utilise sa capture Google Street View fournie directement, sans téléchargement ni nouveau screenshot Google. L’attribution et le lien d’origine sont conservés ; la permission de republication n’est pas vérifiée. Le remplacement par une image libre (Mapillary ou autre) reste souhaitable avant diffusion. Cette exception ne modifie pas le circuit de recherche des autres photos.

Exception temporaire pour GT-01, « Blue band on licence plates » au Guatemala. Conserver l’ancienne image Wikimedia avec son crédit et sa licence tant qu’un cliché Mapillary assez net ne montre pas la bande bleue sans dévoiler de numéro lisible.

## Préparation et contrôle

1. Vérifier visuellement l’indice, le pays et la netteté. Préserver les masquages nécessaires. Garder le cadrage d’une capture fournie sauf demande contraire.
2. Encoder une seule fois après le cadrage, sans agrandir. Pour un import avec Sharp, utiliser `sharp(source).webp({ quality: 95, effort: 5 })`. Réutiliser un WebP 95 déjà vérifié. Pour une nouvelle photo dans les formulaires d’édition, utiliser `app/lib/scoutrPhoto.ts`.
3. Déposer le fichier sous un nom unique en `.webp` avec le type `image/webp`. Vérifier le retour HTTP 200, le décodage et les dimensions avant de mettre à jour la fiche existante.
4. Relever l’auteur du cliché, son organisation éventuelle, la date, l’identifiant et le lien original (Mapillary avec `pKey` le cas échéant), ainsi que la licence et son URL exactes. Les liens et licences des autres sources ne doivent jamais être présentés comme des crédits Mapillary. Conserver les conditions d’attribution et de partage à l’identique requises. Préciser le cadrage, la projection éventuelle et la conversion WebP 95 dans les métadonnées et `app/data/metaCredits.json`, accessibles via le lien discret « Credits » de la fiche et du quiz. Le champ `description` contient uniquement l’explication pédagogique : aucun crédit, lien de source, détail de conversion ou licence en texte libre. Pour les imports, renseigner `image_format: "webp"` et `image_quality: 95`.
5. Vérifier le résultat dans All metas puis dans la fiche agrandie. Éviter les doublons de comparaison sauf demande explicite.

## Tag unique
Chaque méta doit avoir exactement un tag descriptif. Le tag générique Road est supprimé : utiliser Road markings, Bollard, Guardrail, Sign, etc. Les métas Scoutr Approved conservent leur indicateur distinct, qui ne compte pas comme un tag.
