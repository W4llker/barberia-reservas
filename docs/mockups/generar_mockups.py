from PIL import Image, ImageDraw, ImageFont

REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
def f(sz, b=False): return ImageFont.truetype(BOLD if b else REG, sz)
DJ="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def fi(sz): return ImageFont.truetype(DJ, sz)

NAVY = (18, 30, 46); RED = (172, 31, 43); GREY = (230, 231, 232); DARK = (60, 60, 60)
MID = (140, 140, 140); WHITE = (255, 255, 255); GREEN = (46, 125, 50); AMBER = (230, 140, 0)
LIGHT = (245, 246, 248); BORDER = (200, 203, 208)

W, H = 360, 740
S = 2  # supersample

def phone(title):
    im = Image.new("RGB", (W*S, H*S), WHITE)
    d = ImageDraw.Draw(im)
    # status bar
    d.rectangle([0, 0, W*S, 28*S], fill=NAVY)
    d.text((14*S, 7*S), "9:41", font=f(12*S, True), fill=WHITE)
    d.text((W*S-70*S, 7*S), "▲ ▮ 100%", font=fi(11*S), fill=WHITE)
    # app bar
    d.rectangle([0, 28*S, W*S, 80*S], fill=NAVY)
    d.text((18*S, 44*S), title, font=f(18*S, True), fill=WHITE)
    return im, d

def tabbar(d, active):
    y = H*S - 64*S
    d.rectangle([0, y, W*S, H*S], fill=WHITE)
    d.line([0, y, W*S, y], fill=BORDER, width=S)
    tabs = ["Reservas", "Nueva", "Cuenta"]
    icons = ["▤", "+", "●"]
    for i, t in enumerate(tabs):
        cx = (W*S/3)*(i+0.5)
        col = RED if i == active else MID
        d.text((cx, y+18*S), icons[i], font=fi(18*S), fill=col, anchor="mm")
        d.text((cx, y+44*S), t, font=f(11*S, i == active), fill=col, anchor="mm")

def button(d, x1, y1, x2, y2, text, fill=RED, fg=WHITE, outline=None):
    d.rounded_rectangle([x1*S, y1*S, x2*S, y2*S], radius=8*S, fill=fill, outline=outline, width=S)
    d.text(((x1+x2)/2*S, (y1+y2)/2*S), text, font=f(14*S, True), fill=fg, anchor="mm")

def field(d, x, y, label, value, w=320, h=42):
    d.text((x*S, (y-16)*S), label, font=f(11*S), fill=MID)
    d.rounded_rectangle([x*S, y*S, (x+w)*S, (y+h)*S], radius=6*S, fill=LIGHT, outline=BORDER, width=S)
    d.text(((x+12)*S, (y+h/2)*S), value.replace("  ~v",""), font=f(13*S), fill=DARK, anchor="lm")
    if value.endswith("~v"): d.polygon([((x+w-20)*S,(y+h/2-3)*S),((x+w-8)*S,(y+h/2-3)*S),((x+w-14)*S,(y+h/2+4)*S)], fill=MID)

def chip(d, x, y, text, col):
    tw = d.textlength(text, font=f(10*S, True))
    d.rounded_rectangle([x*S, y*S, x*S+tw+16*S, (y+18)*S], radius=9*S, fill=col)
    d.text((x*S+8*S, (y+9)*S), text, font=f(10*S, True), fill=WHITE, anchor="lm")

def card(d, y, serv, prof, fecha, estado, col):
    d.rounded_rectangle([16*S, y*S, 344*S, (y+78)*S], radius=8*S, fill=WHITE, outline=BORDER, width=S)
    d.rectangle([16*S, y*S, 21*S, (y+78)*S], fill=col)
    d.text((32*S, (y+12)*S), serv, font=f(14*S, True), fill=NAVY)
    d.text((32*S, (y+34)*S), prof, font=f(12*S), fill=DARK)
    d.text((32*S, (y+54)*S), fecha, font=f(12*S), fill=MID)
    chip(d, 258, y+12, estado, col)

# 1. Login
im, d = phone("BarberApp")
d.text((W*S/2, 150*S), "✂", font=fi(54*S), fill=RED, anchor="mm")
d.text((W*S/2, 205*S), "Reserva tu hora", font=f(22*S, True), fill=NAVY, anchor="mm")
d.text((W*S/2, 232*S), "Inicia sesión para continuar", font=f(13*S), fill=MID, anchor="mm")
field(d, 20, 300, "Correo electrónico", "cliente@correo.cl")
field(d, 20, 372, "Contraseña", "••••••••")
button(d, 20, 440, 340, 486, "Iniciar sesión")
d.text((W*S/2, 520*S), "¿No tienes cuenta?  Regístrate", font=f(12*S), fill=NAVY, anchor="mm")
d.text((W*S/2, 690*S), "POST /auth/login → token", font=f(10*S), fill=MID, anchor="mm")
im.save("./m1_login.png")

# 2. Mis reservas
im, d = phone("Mis reservas")
d.text((18*S, 96*S), "Próximas", font=f(13*S, True), fill=DARK)
card(d, 118, "Corte clásico · 30 min", "Prof. Diego Rojas", "Mié 03 dic · 16:00 – 16:30", "Confirmada", GREEN)
card(d, 206, "Corte + barba · 45 min", "Prof. Camila Soto", "Sáb 06 dic · 11:00 – 11:45", "Pendiente", AMBER)
d.text((18*S, 304*S), "Historial", font=f(13*S, True), fill=DARK)
card(d, 326, "Afeitado · 20 min", "Prof. Diego Rojas", "Lun 17 nov · 18:00 – 18:20", "Atendida", MID)
card(d, 414, "Corte clásico · 30 min", "Prof. Camila Soto", "Vie 07 nov · 10:00 – 10:30", "Cancelada", (120,120,120))
# FAB
d.ellipse([(W-76)*S, (H-150)*S, (W-20)*S, (H-94)*S], fill=RED)
d.text(((W-48)*S, (H-122)*S), "+", font=f(30*S, True), fill=WHITE, anchor="mm")
tabbar(d, 0)
im.save("./m2_reservas.png")

# 3. Nueva reserva
im, d = phone("Nueva reserva")
field(d, 20, 112, "Servicio", "Corte clásico · 30 min · $12.000  ▾")
field(d, 20, 184, "Profesional", "Diego Rojas  ▾")
field(d, 20, 256, "Fecha", "Miércoles 03 de diciembre  ▾")
d.text((20*S, 318*S), "Horarios disponibles", font=f(11*S), fill=MID)
slots = ["10:00","10:30","11:00","11:30","15:00","15:30","16:00","16:30","17:00"]
for i, s in enumerate(slots):
    col, row = i % 3, i // 3
    x1 = 20 + col*110; y1 = 336 + row*44
    sel = (s == "16:00"); busy = s in ("11:00", "15:30")
    fill = RED if sel else (GREY if busy else WHITE)
    fg = WHITE if sel else (MID if busy else NAVY)
    d.rounded_rectangle([x1*S, y1*S, (x1+100)*S, (y1+34)*S], radius=6*S, fill=fill, outline=BORDER, width=S)
    d.text(((x1+50)*S, (y1+17)*S), s if not busy else s+" x", font=f(12*S, sel), fill=fg, anchor="mm")
field(d, 20, 492, "Notas (opcional)", "Degradado bajo")
button(d, 20, 560, 340, 606, "Confirmar reserva")
d.text((W*S/2, 630*S), "El término se calcula con la duración del servicio", font=f(10*S), fill=MID, anchor="mm")
tabbar(d, 1)
im.save("./m3_nueva.png")

# 4. Detalle
im, d = phone("Detalle de reserva")
d.rounded_rectangle([16*S, 100*S, 344*S, 176*S], radius=8*S, fill=(232, 245, 233))
d.text((W*S/2, 124*S), "✔  Reserva confirmada", font=fi(16*S), fill=GREEN, anchor="mm")
d.text((W*S/2, 152*S), "Te enviaremos un recordatorio 2 h antes", font=f(11*S), fill=DARK, anchor="mm")
rows = [("Servicio", "Corte clásico (30 min)"), ("Profesional", "Diego Rojas"),
        ("Fecha", "Miércoles 03 de diciembre"), ("Hora", "16:00 – 16:30"),
        ("Precio", "$12.000"), ("Estado", "Confirmada"), ("Notas", "Degradado bajo")]
y = 200
for k, v in rows:
    d.text((20*S, y*S), k, font=f(11*S), fill=MID)
    d.text((20*S, (y+16)*S), v, font=f(14*S, True), fill=NAVY)
    d.line([20*S, (y+42)*S, 340*S, (y+42)*S], fill=GREY, width=S)
    y += 52
button(d, 20, 578, 174, 620, "Reagendar", fill=WHITE, fg=NAVY, outline=NAVY)
button(d, 186, 578, 340, 620, "Cancelar", fill=WHITE, fg=RED, outline=RED)
d.text((W*S/2, 648*S), "PATCH /api/reservas/{id} · DELETE /api/reservas/{id}", font=f(9*S), fill=MID, anchor="mm")
tabbar(d, 0)
im.save("./m4_detalle.png")

# 5. Cuenta
im, d = phone("Mi cuenta")
d.ellipse([(W/2-36)*S, 104*S, (W/2+36)*S, 176*S], fill=NAVY)
d.text((W*S/2, 140*S), "MB", font=f(24*S, True), fill=WHITE, anchor="mm")
d.text((W*S/2, 196*S), "Marcelo Báez", font=f(18*S, True), fill=NAVY, anchor="mm")
d.text((W*S/2, 220*S), "cliente@correo.cl · Rol: cliente", font=f(12*S), fill=MID, anchor="mm")
items = ["Mis datos", "Sucursal preferida: Providencia", "Notificaciones", "Acerca de la app · v0.1.0"]
y = 262
for it in items:
    d.rounded_rectangle([16*S, y*S, 344*S, (y+48)*S], radius=8*S, fill=LIGHT, outline=BORDER, width=S)
    d.text((32*S, (y+24)*S), it, font=f(13*S), fill=DARK, anchor="lm")
    d.text((326*S, (y+24)*S), "›", font=fi(18*S), fill=MID, anchor="mm")
    y += 58
button(d, 20, 520, 340, 566, "Cerrar sesión", fill=WHITE, fg=RED, outline=RED)
d.text((W*S/2, 592*S), "POST /auth/logout → token revocado", font=f(10*S), fill=MID, anchor="mm")
tabbar(d, 2)
im.save("./m5_cuenta.png")

# Composite: 5 phones in a row with frame
names = ["m1_login", "m2_reservas", "m3_nueva", "m4_detalle", "m5_cuenta"]
labels = ["1. Inicio de sesión", "2. Mis reservas", "3. Nueva reserva", "4. Detalle / confirmación", "5. Mi cuenta"]
pw, ph = W*S, H*S
pad = 40*S; frame = 10*S; labh = 50*S
comp = Image.new("RGB", (5*pw + 6*pad + 10*frame, ph + 2*frame + labh + 2*pad), WHITE)
cd = ImageDraw.Draw(comp)
x = pad
for n, lab in zip(names, labels):
    im = Image.open(f"./{n}.png")
    cd.rounded_rectangle([x, pad, x+pw+2*frame, pad+ph+2*frame], radius=36*S, fill=(25, 25, 25))
    comp.paste(im, (x+frame, pad+frame))
    cd.text((x+frame+pw/2, pad+ph+2*frame+labh/2), lab, font=f(22*S, True), fill=NAVY, anchor="mm")
    x += pw + 2*frame + pad
comp.save("./fig_mockups.png")

# Navigation flow diagram
FW, FH = 1500*S, 520*S
nav = Image.new("RGB", (FW, FH), WHITE)
nd = ImageDraw.Draw(nav)
def box(x, y, w, h, title, sub, col=NAVY):
    nd.rounded_rectangle([x, y, x+w, y+h], radius=12*S, fill=WHITE, outline=col, width=3*S)
    nd.rectangle([x, y, x+w, y+34*S], fill=col)
    nd.rounded_rectangle([x, y, x+w, y+34*S], radius=12*S, fill=col)
    nd.rectangle([x, y+18*S, x+w, y+34*S], fill=col)
    nd.text((x+w/2, y+17*S), title, font=f(16*S, True), fill=WHITE, anchor="mm")
    for i, s in enumerate(sub):
        nd.text((x+w/2, y+56*S+i*22*S), s, font=f(13*S), fill=DARK, anchor="mm")
def arrow(x1, y1, x2, y2, label="", col=RED):
    nd.line([x1, y1, x2, y2], fill=col, width=3*S)
    import math
    a = math.atan2(y2-y1, x2-x1); L = 14*S
    p1 = (x2 - L*math.cos(a-0.4), y2 - L*math.sin(a-0.4)); p2 = (x2 - L*math.cos(a+0.4), y2 - L*math.sin(a+0.4))
    nd.polygon([ (x2,y2), p1, p2], fill=col)
    if label:
        mx, my = (x1+x2)/2, (y1+y2)/2
        tw = nd.textlength(label, font=f(12*S))
        nd.rectangle([mx-tw/2-6*S, my-10*S, mx+tw/2+6*S, my+10*S], fill=WHITE)
        nd.text((mx, my), label, font=f(12*S), fill=DARK, anchor="mm")

bw, bh = 250*S, 150*S
box(40*S, 60*S, bw, bh, "Inicio de sesión", ["POST /auth/login", "Guarda token (SecureStore)", "Sin sesión → siempre aquí"])
box(40*S, 300*S, bw, bh, "Registro", ["POST /auth/registro", "Rol: cliente"])
box(400*S, 60*S, bw, bh, "Mis reservas (tab)", ["GET /api/reservas", "Próximas e historial", "Pull-to-refresh"])
box(760*S, 60*S, bw, bh, "Nueva reserva (tab)", ["GET /api/servicios", "GET /api/profesionales", "POST /api/reservas (409 si choca)"])
box(760*S, 300*S, bw, bh, "Detalle de reserva", ["GET /api/reservas/{id}", "PATCH reagendar", "DELETE cancelar"])
box(1120*S, 60*S, bw, bh, "Mi cuenta (tab)", ["GET /auth/me", "POST /auth/logout", "Revoca token → vuelve a Login"])
box(1120*S, 300*S, bw, bh, "Cliente de API (facade)", ["Mismo contrato que la web", "Authorization: Bearer", "401 → cierra sesión"], col=MID)

arrow(290*S, 135*S, 400*S, 135*S, "token OK")
arrow(165*S, 300*S, 165*S, 210*S, "cuenta creada")
arrow(650*S, 110*S, 760*S, 110*S, "botón + / tab Nueva")
arrow(760*S, 160*S, 650*S, 160*S, "201 creada")
arrow(525*S, 210*S, 760*S, 360*S, "toca una reserva")
arrow(885*S, 300*S, 885*S, 210*S, "guardar")
arrow(1010*S, 135*S, 1120*S, 135*S, "tab Cuenta")
arrow(1245*S, 210*S, 1245*S, 300*S, "", col=MID)
nd.text((FW/2, FH-30*S), "Barra inferior: Reservas · Nueva · Cuenta (navegación por pestañas, visible solo con sesión activa)", font=f(13*S), fill=MID, anchor="mm")
nav.save("./fig_navegacion.png")
print("ok")
