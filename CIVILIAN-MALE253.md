# Three remaining generic male civilians: anatomical garments and hands

The broad worker, slender blue formal jacket and older olive-shirt citizen now
render the already verified licensed County male body retarget pieces through a
small generic adapter. The corresponding source roles 0, 3 and 1 already match
each existing generic skeleton's shoulder/hip dimensions and elbow/knee/ankle
lengths. Their original generic root scale, skin, shirt, trousers, hair and new
individualized anatomical face are unchanged. The 2.52 distant-head LOD and
existing velocity-driven NPC animation remain intact. Both female body pilots
are unchanged.

No raw geometry is duplicated: the adapter calls the project's County decoder
and shares its geometry between the Attilan and town templates. Separate
skinned shirt, full trousers, shoes, and exposed anatomical hands/skin render
through the existing twelve-bone controller. County-specific overalls and vest
material programs are discarded. The generic materials retain the actor-specific
palette, subtle fabric seams, existing raised collar/ceremonial trim and belt
relief. The older olive resident's tailored long sleeves replace the old short
primitive sleeve shapes. The union is retained only as a hidden QA/projection
surface; it is not a second rendered outfit or gameplay mesh.

Validation: `tests/civilian-male253.test.mjs` checks original source mapping, exact
palette and root scale, shared geometry, normalized joint weights, four visible
pieces on the original skeleton, 97,712 finite posed samples, and sampled shoe
floor heights +.0050 to +.0072. Generic and female/rescue regression tests pass.
`qa/civilian-male253-game.cjs` tests actual Attilan story checkpoint, all three
male front/detail/side/rear views and autonomous district walking, using an
existing QA-only isolated camera. Comparison images use the exact prior module
with the same camera, no story/AI modifications. No GTA V asset parity or
physical-device testing is claimed.
