'use strict';
// Synthetic sourcing references. Each design has two explicitly specified configurations.
// Name, Chinese description, finish, substrate, US ordering unit, two specs, two illustrative EXW prices and MOQ.
(function(scope){
const data=`
#Surfaces|Stone & tile|Stonework|Request joint layout, lot sample and edge profile
Quartz slab|石英石台面|Arctic white|Engineered quartz|slab|63 × 126 in · 20 mm;63 × 126 in · 30 mm|210,310|12
Marble vanity top|大理石台面|Silver vein|Natural marble|each|36 × 22 in;60 × 22 in|94,149|15
Travertine tile|洞石砖|Honed beige|Travertine|piece|12 × 24 in;24 × 24 in|8.6,17|200
Terracotta paver|陶土地砖|Burnt sienna|Fired clay|piece|8 × 8 in;12 × 12 in|1.32,2.4|500
Terrazzo tile|水磨石砖|Ivory mix|Cement terrazzo|piece|16 × 16 in;24 × 24 in|6.5,11|200
#Surfaces|Timber & cork|Lumber|Confirm moisture content, grading and cut list
Solid oak plank|实木地板|Oiled oak|White oak|piece|5 in × 6 ft;7 in × 6 ft|12,19|120
Walnut veneer|胡桃木皮|Smoked walnut|Real wood veneer|sheet|24 × 96 in;48 × 96 in|9,17|80
Cork floor tile|软木地板|Honey|Pressed cork|piece|12 × 12 in;12 × 24 in|1.5,3|400
Composite deck board|木塑地板|Weathered gray|Wood polymer composite|piece|5.5 in × 8 ft;5.5 in × 12 ft|11,17|100
Pine lumber|松木方|Natural pine|Pine|piece|2 × 4 × 8 ft nominal;2 × 6 × 8 ft nominal|3.4,5.2|300
#Surfaces|Wall finishes|Lumber|Confirm joint, backing and wall application
Fluted walnut panel|胡桃木格栅|Toasted walnut|Walnut veneer on MDF|panel|16 × 96 in;24 × 96 in|22,32|45
Wave wall panel|波浪墙板|Primed white|Molded gypsum|panel|20 × 20 in;24 × 24 in|5,8|100
Linen wallcovering|亚麻纹壁纸|Flax|Nonwoven paper|roll|21 in × 33 ft;36 in × 33 ft|14,23|60
Crown molding|顶角线|Paintable white|Polyurethane|piece|3 × 96 in;5 × 96 in|3.8,5.8|200
Window stool|窗台线|White|Cellular PVC|piece|5 × 48 in;7 × 72 in|4,8|100
#Surfaces|Stair parts|Joinery|Confirm installation drawing, supports and final field dimensions
Oak stair tread|橡木踏板|Clear oak|Oak|piece|36 × 11.5 in;48 × 11.5 in|18,26|50
Stair riser|楼梯踢面|Primed white|MDF|piece|36 × 7.5 in;48 × 7.5 in|5,7|75
Square baluster|金属栏杆|Satin black|Steel|piece|34 in;38 in|3.2,4|200
Round handrail|楼梯扶手|Black|Aluminum|length|6 ft;8 ft|16,21|30
Handrail bracket|扶手托架|Satin steel|Stainless steel|each|2.5 in projection;3.5 in projection|2,3|150
#Envelope|Wall & roof layers|Envelope|Confirm substrate, assembly, tested performance and project approvals
Gypsum board|石膏板|Gray paper|Gypsum|sheet|4 × 8 ft · 1/2 in;4 × 8 ft · 5/8 in|7,9|180
Fiberglass batt|玻璃棉|Rose|Glass fiber|roll|15 in wide · 3.5 in thick;23 in wide · 5.5 in thick|19,32|75
Foam insulation|挤塑板|Sky blue|Extruded polystyrene|sheet|4 × 8 ft · 1 in;4 × 8 ft · 2 in|12,22|100
Roofing membrane|屋面防水卷材|Charcoal|EPDM|roll|5 × 25 ft;10 × 25 ft|67,124|30
Architectural shingle|沥青瓦|Slate gray|Asphalt composite|bundle|20 sq ft;30 sq ft|13,19|100
#Openings|Doors & windows|Glazing|Confirm rough opening, handing, glazing, hardware and local performance requirements
Paneled entry door|入户门|Forest green|Steel skin|set|32 × 80 in;36 × 80 in|235,269|10
Interior panel door|室内门|Light oak|Veneered wood|each|30 × 80 in;32 × 80 in|76,88|20
Sliding patio door|推拉门|Black|Aluminum and glass|set|72 × 80 in;96 × 80 in|345,479|8
Casement window|平开窗|Black|Aluminum and glass|set|24 × 48 in;36 × 60 in|117,185|12
Double-hung window|双提窗|White|Vinyl and glass|set|28 × 48 in;36 × 60 in|129,188|12
#Openings|Cabinet units|Joinery|Confirm shop drawing, hinge side, finish sample and included hardware
Wardrobe module|衣柜|Oiled oak|Oak veneer|unit|30 × 84 in;36 × 96 in|216,288|10
Shaker base cabinet|地柜|Mist blue|Painted wood|unit|24 in wide;30 in wide|89,119|20
Shaker wall cabinet|吊柜|Cloud white|Painted wood|unit|24 × 30 in;36 × 36 in|69,97|20
Floating shelf|悬浮搁板|White|MDF on steel|set|24 × 10 in;36 × 10 in|8,13|40
Closet rail|挂衣杆|Brushed metal|Stainless steel|set|36 in;60 in|5.5,9|100
#Kitchen & bath|Sanitary fixtures|Ceramics|Confirm cutout, mounting, drain and connection drawing
Round framed mirror|圆镜|Brass rim|Glass and aluminum|each|24 in dia;32 in dia|24,37|30
Frameless shower door|淋浴隔断|Clear|Glass and steel|set|30 × 72 in;36 × 78 in|118,145|10
Freestanding tub|独立浴缸|Gloss white|Acrylic|each|59 in;67 in|215,280|6
Two-piece toilet|坐便器|White|Vitreous china|set|10 in rough-in;12 in rough-in|74,85|24
Vessel sink|台上盆|Gloss white|Porcelain|each|14 in dia;17 in dia|19,28|30
#Kitchen & bath|Sink & shower|Water|Confirm fixture centerlines, included trim, connections and product documents
Single bowl sink|单槽水槽|Satin steel|304 stainless steel|each|25 × 18 in;30 × 19 in|39,57|30
Floating vanity|悬空浴室柜|Walnut|Veneered cabinet with sink|set|30 in;48 in|126,216|10
Wall-mounted faucet|入墙龙头|Brass|Brass body|set|7 in reach;9 in reach|32,39|45
Hand shower kit|手持花洒|Bright chrome|ABS and brass|set|60 in hose;72 in hose|14,18|60
Shower mixer|淋浴混水阀|Satin steel|Brass valve|set|2 outlets;3 outlets|42,54|40
#Hardware plus|Architectural fittings|Fittings|Verify hole pattern, substrate and fixing accessories
Towel ring|毛巾环|Black|Zinc alloy|each|6 in;8 in|3.7,4.5|100
Robe hook|挂衣钩|Polished brass|Brass|each|1.5 in projection;2.5 in projection|2.4,3.7|150
Tissue holder|纸巾架|Chrome|Stainless steel|each|6 in;8 in|4.3,5.4|100
Entry lockset|入户锁|Black|Steel and zinc|set|2-3/8 in backset;2-3/4 in backset|19,21|50
Tool pegboard|工具洞洞板|Graphite|Perforated steel|panel|24 × 24 in;24 × 48 in|13,22|40
#Lighting & air|Decorative lighting|Lighting|US supply requested · confirm driver, mounting and applicable listing
Globe pendant|玻璃吊灯|Opal and brass|Glass and metal|each|8 in globe;12 in globe|18,29|30
Globe chandelier|多头吊灯|Brass|Opal glass and metal|each|26 in span;36 in span|79,123|10
Bronze sconce|壁灯|Oil-rubbed bronze|Metal|each|6 in shade;9 in shade|15,21|40
Recessed downlight|嵌入筒灯|White trim|LED aluminum|each|4 in cutout;6 in cutout|4,6|100
Track spotlight kit|轨道射灯|Black|Aluminum|set|3 ft track;6 ft track|22,32|25
#Lighting & air|Linear light & airflow|Air|Confirm supply, connection, opening size and test data
LED tape|灯带|Warm white|Flexible PCB|roll|16 ft · 24 V;32 ft · 24 V|8,15|100
Linear ceiling light|线形灯|White|Aluminum and diffuser|each|36 in;48 in|16,22|50
Wood blade fan|吊扇|Walnut|Wood and metal|set|48 in span;60 in span|59,87|15
Bathroom exhaust fan|排风扇|White|Steel and ABS|set|4 in duct;6 in duct|22,31|30
Return air grille|回风口|White|Steel|each|12 × 8 in;20 × 12 in|4.4,9|80
#Electrical|Wiring supplies|Electrical|Request US configuration and documentation for intended installation
Rocker switch|墙壁开关|White|Polycarbonate|each|Single pole;Three-way|1.2,1.8|200
GFCI receptacle|防漏电插座|White|Polycarbonate|each|15 A;20 A|6.8,8|100
Old work box|底盒|Blue|PVC|each|1 gang;2 gang|0.54,0.92|500
Copper building wire|铜线|Bare copper|Copper|coil|12 AWG · 100 ft;10 AWG · 100 ft|28,44|25
Flexible conduit|金属软管|Silver|Galvanized steel|coil|1/2 in · 25 ft;3/4 in · 25 ft|9,13|50
#Plumbing|Pipe & valves|Water|Confirm nominal size, pressure class, connection and applicable documents
PVC elbow|弯头|White|PVC|each|1-1/2 in · 90°;2 in · 90°|0.48,0.73|250
PEX tubing|地暖水管|Red|Cross-linked PE|coil|1/2 in × 100 ft;3/4 in × 100 ft|20,35|50
Copper tee|三通|Copper|Copper|each|1/2 in;3/4 in|0.8,1.3|300
Lever ball valve|球阀|Brass and red|Brass|each|1/2 in;1 in|3,6.7|150
Round drain grate|圆地漏|Polished steel|Stainless steel|each|4 in;6 in|3,5.5|100
#Jobsite|Workshop tools|Tools|Confirm drive, accessories and package contents
Cordless drill|充电电钻|Teal|Steel and ABS|kit|12 V;18 V|27,42|24
Curved claw hammer|羊角锤|Natural wood|Hardened steel|each|16 oz;20 oz|4,5.5|80
Adjustable wrench|活动扳手|Chrome|Alloy steel|each|8 in;12 in|3.1,5.4|100
Diamond blade|金刚石锯片|Silver|Diamond rim steel|each|4.5 in;7 in|4.2,7|100
Silicone sealant|硅胶|Clear|Silicone|tube|5 fl oz;10 fl oz|1.3,2|300
#Jobsite|Layout & demolition|Tools|Confirm working length and included accessories
Pry bar|撬棒|Gunmetal|Forged steel|each|12 in;18 in|3,5|100
Rubber mallet|橡胶锤|Black|Rubber and wood|each|16 oz;24 oz|2,3|100
Magnetic torpedo level|磁力水平尺|Red|Aluminum|each|7 in;9 in|2,3|100
Combination square|组合角尺|Black|Stainless steel|each|6 in;12 in|3,4.5|100
Chalk reel|墨斗|Yellow|ABS|each|50 ft;100 ft|2,3.2|100
#Jobsite|Cutting tools|Tools|Confirm jaw profile, blade and grip
Long nose pliers|尖嘴钳|Red|Steel|each|6 in;8 in|2,3|100
Wire stripper|剥线钳|Orange|Steel|each|10–18 AWG;16–26 AWG|3,3.6|90
Pipe wrench|管钳|Red|Cast iron|each|12 in;18 in|5,8|80
Utility knife|美工刀|Yellow|Steel and ABS|each|9 mm;18 mm|0.8,1.5|200
Bolt cutters|断线钳|Yellow|Alloy steel|each|18 in;24 in|10,16|30
#Jobsite|Power tools|Tools|Confirm US connection, accessories and product information
Brad nailer|气钉枪|Red|Aluminum|each|18 gauge · 1-1/4 in;18 gauge · 2 in|23,29|20
Palm sander|砂光机|Red|Steel and ABS|each|1/4 sheet;1/3 sheet|14,19|20
Angle grinder|角磨机|Red|Steel and ABS|each|4.5 in;5 in|19,25|24
Jigsaw|曲线锯|Teal|Steel and ABS|each|5 A;7 A|21,29|24
Heat gun|热风枪|Yellow|Metal and polymer|each|1200 W;1500 W|9,12|40
#Jobsite|Bits & sockets|Tools|Confirm shank, fit and case
Socket set|套筒组|Chrome|Alloy steel|set|1/4 in drive;3/8 in drive|14,24|60
Twist drill kit|麻花钻|Gold|High speed steel|set|13 bits;21 bits|3,7|100
Bi-metal hole saw|开孔器|Red|Tool steel|each|2 in;4 in|3,6|80
Step drill|阶梯钻|Silver|High speed steel|each|1/2 in max;1 in max|3,6|80
Masonry bit kit|混凝土钻头|Silver|Carbide tip|set|4-bit set;6-bit set|4.2,6|80
#Jobsite|Protective equipment|Safety|Verify fit, intended use and applicable test documentation before purchase
Safety goggles|护目镜|Clear|Polycarbonate|pair|Direct vent;Indirect vent|1.5,2|200
Work gloves|劳保手套|Tan|Leather|pair|Size M;Size XL|2.5,3|200
Earmuffs|防噪耳罩|Red|Polymer|pair|Fixed band;Adjustable band|4,6|100
Hard hat|安全帽|White|HDPE|each|Pin-lock;Ratchet|3,5|100
Dust mask|防尘口罩|White|Nonwoven|pack|10 units;20 units|2,4|200
#Kitchen & bath|Bathroom fixtures|Ceramics|Confirm rough-in, installation drawing and accessory package
Wall-hung toilet|挂墙马桶|White|Porcelain|each|19 in depth;22 in depth|67,89|24
Pedestal sink|立柱盆|White|Vitreous china|set|20 in wide;24 in wide|35,46|28
Shower base|淋浴底盘|Gloss white|Acrylic|each|36 × 48 in;36 × 60 in|85,115|12
Bath screen|浴缸玻璃屏|Clear|Glass|each|30 × 56 in;34 × 60 in|74,97|12
Tub filler|浴缸龙头|Chrome|Brass|set|35 in tall;40 in tall|66,82|28
#Kitchen & bath|Bath trim|Water|Match manufacturer's installation template and connection
Flush plate|冲水面板|White|ABS|each|8 × 5 in;10 × 6 in|6,9|80
Pop-up drain|弹跳下水器|Chrome|Brass|each|With overflow;Without overflow|3,4|150
Sink P-trap|存水弯|White|PVC|each|1-1/4 in;1-1/2 in|1.4,1.8|200
Wall shower arm kit|淋浴臂套装|Chrome|Stainless steel|set|6 in head;8 in head|9,14|80
Shower niche|壁龛|Gray|Foam core|each|12 × 12 in;12 × 24 in|13,22|40
#Kitchen & bath|Washroom accessories|Fittings|Confirm mounting and intended loading
Grab bar|无障碍扶手|Satin steel|Stainless steel|each|18 in;30 in|7,12|50
Glass corner shelf|玻璃角架|Clear|Glass and steel|each|8 in;12 in|4,6|60
Medicine cabinet|镜柜|Polished|Mirror and steel|each|16 × 24 in;24 × 30 in|31,44|30
Wall hair dryer|挂墙吹风机|White|ABS|set|1200 W;1500 W|10,14|50
Toilet brush set|马桶刷|Satin|Steel and nylon|set|Floor mount;Wall mount|3,4.5|100
#Kitchen & bath|Kitchen fixtures|Water|Confirm countertop cutout, services and connection details
Pot filler|折叠龙头|Black|Brass|each|18 in reach;24 in reach|23,34|45
Drinking water tap|净水龙头|Satin|Stainless steel|each|Single inlet;Dual inlet|9,13|100
Waste disposer|垃圾处理器|Black|Steel and ABS|each|1/2 hp;3/4 hp|45,68|32
Range hood|抽油烟机|Brushed|Stainless steel|unit|30 in;36 in|76,96|20
Soap pump|皂液器|Satin|Steel and PE|set|12 fl oz;18 fl oz|3,5|90
#Kitchen & bath|Cabinet organizers|Joinery|Check clear cabinet width and mounting
Dish drying rack|沥水架|Chrome|Stainless steel|set|16 in;20 in|6,9|80
Cutlery tray|餐具收纳盒|Natural|Bamboo|each|12 in;18 in|4,6|80
Lazy Susan|转角拉篮|Chrome|Steel wire|set|24 in dia;28 in dia|26,33|30
Pullout waste bin|垃圾桶拉篮|Gray|Steel and PP|set|2 × 20 L;2 × 30 L|34,46|30
Pantry pullout|调料拉篮|Chrome|Steel wire|set|6 in;9 in|19,25|40
#Hardware plus|Door accessories|Fittings|Check door thickness, backset and drilling pattern
Passage knob|球形门锁|Brushed nickel|Zinc alloy|set|2-3/8 in backset;2-3/4 in backset|6,7|80
Door kick plate|踢门板|Brushed|Stainless steel|piece|8 × 30 in;10 × 34 in|6,9|70
Wall doorstop|门挡|Satin|Steel and rubber|each|3 in;4 in|0.7,1|250
Door chain|门链|Chrome|Steel|set|6 in;8 in|1.2,1.6|150
Door viewer|猫眼|Black|Brass and glass|each|14 mm bore;16 mm bore|1.8,2.1|200
#Hardware plus|Tracks & seals|Fittings|Confirm track length, clearance and fasteners
Barn door track|谷仓门轨道|Black|Steel|set|6 ft;8 ft|16,24|35
Barrel bolt|门插销|Brass|Brass|each|4 in;6 in|1.5,2|120
Recessed door pull|嵌入拉手|Black|Zinc alloy|each|4 in;6 in|2.3,3.5|120
Door threshold|过门条|Silver|Aluminum|piece|36 in;72 in|6,11|75
Weather seal|密封条|Black|EPDM|roll|16 ft;32 ft|2,3.5|100
#Hardware plus|Window hardware|Glazing|Confirm window profile, handing and mounting
Sash lock|窗锁|Satin|Zinc alloy|set|2 in centers;2-1/4 in centers|1.5,1.8|120
Window crank|摇窗器|White|Aluminum|each|Left hand;Right hand|4,4.2|100
Insect screen|纱窗网|Charcoal|Fiberglass|roll|36 in × 50 ft;48 in × 50 ft|9,13|50
Friction stay|窗滑撑|Black|Stainless steel|pair|12 in;16 in|2.5,4|100
Spline roller|纱窗压轮|Natural|Wood and steel|each|1.25 in;1.5 in|1.2,1.6|150
#Hardware plus|Furniture fittings|Fittings|Check loads and attachment points
Shelf angle|层板角码|Zinc|Steel|pair|6 in;10 in|1.5,2.8|100
Furniture leg|家具脚|Black|Steel|each|4 in;8 in|2,3.2|200
Swivel caster|万向轮|Black|Rubber and steel|each|2 in;4 in|1.5,3.9|100
Screw hook|螺丝钩|Brass|Plated steel|pack|25 × 1 in;25 × 2 in|1.3,2|120
Folding bracket|折叠支架|Silver|Steel|pair|10 in;16 in|4,7|80
#Hardware plus|Fixings|Fittings|Verify thread, pullout requirements and grade
Wood screws|木螺丝|Zinc|Steel|box|100 × #8 × 1 in;100 × #8 × 2 in|1.6,2.3|150
Framing nails|框架钉|Galvanized|Steel|box|5 lb · 2 in;5 lb · 3 in|5,6|100
Threaded rod|全牙丝杆|Zinc|Steel|length|1/4 in × 36 in;3/8 in × 36 in|1.6,2.4|150
Wall anchors|膨胀管|Red|Nylon|pack|100 × 6 mm;100 × 8 mm|1,1.4|150
Flat washers|平垫圈|Silver|Stainless steel|pack|100 × 1/4 in;100 × 3/8 in|1.5,2.5|120
#Outdoor|Landscaping|Stonework|Check grade, layout, frost exposure and lot compatibility
Concrete paver|水泥铺路砖|Gray|Concrete|piece|12 × 12 in;16 × 16 in|1.2,2.2|400
Clay brick|红砖|Rust|Clay|piece|Modular;Queen|0.35,0.48|2000
Hollow masonry block|空心砌块|Gray|Concrete|piece|6 × 8 × 16 in;8 × 8 × 16 in|1.3,1.7|500
Landscape edging|花园收边带|Black|Polyethylene|roll|20 ft;40 ft|6,11|100
Limestone gravel|石灰岩碎石|Cream|Limestone|bag|20 lb;40 lb|2,3.6|200
#Outdoor|Drainage|Envelope|Confirm profile and joint dimensions
Corrugated drain pipe|波纹排水管|Black|HDPE|length|3 in × 10 ft;4 in × 10 ft|6,8|100
Garden hose|花园水管|Green|PVC|coil|25 ft;50 ft|5,9|80
Trench drain|排水沟|Silver|Steel grate and polymer|piece|24 in;40 in|8,14|70
K-style gutter|雨槽|Charcoal|Aluminum|length|5 in × 10 ft;6 in × 10 ft|8,11|80
Downspout elbow|落水管弯头|Zinc|Galvanized steel|each|2 × 3 in;3 × 4 in|1.8,2.7|150
#Outdoor|Fence & gate|Envelope|Confirm anchoring, coating and panel span
Picket fence|金属围栏|Black|Steel|panel|4 × 6 ft;5 × 8 ft|42,63|30
Garden gate|庭院门|Natural|Cedar|set|36 × 48 in;42 × 60 in|46,65|20
Fence post|立柱|Black|Steel|piece|2 in × 6 ft;3 in × 8 ft|7,13|100
Deck post base|立柱底座|Satin steel|Stainless steel|each|4 × 4 in nominal;6 × 6 in nominal|4,7|100
Gate latch|门闩|Black|Steel|set|4 in;6 in|2,3|120
#Envelope|Roofing & siding|Envelope|Match roof profile, substrate and weather exposure
Standing seam panel|金属屋面板|Charcoal|Coated steel|panel|16 in × 8 ft;16 in × 12 ft|21,32|80
Radiant barrier|隔热膜|Silver|Laminated foil|roll|24 in × 50 ft;48 in × 50 ft|12,19|50
Lap siding|外墙挂板|White|Vinyl|piece|4 in × 12 ft;5 in × 12 ft|4.5,6|200
Clay roof tile|陶瓦|Terracotta|Clay|piece|12 in;16 in|0.8,1.4|1000
Roof vent cap|通风帽|Black|Steel|each|4 in;6 in|5,7|100
#Lighting & air|Exterior lights|Lighting|Confirm outdoor documentation, mounting and supply
Path light|草坪灯|Black|Aluminum|each|16 in;24 in|7,11|80
Patio string lights|庭院灯串|Amber|LED on cable|set|24 ft;48 ft|9,15|70
Outdoor lantern|庭院壁灯|Black|Glass and metal|each|10 in;16 in|12,19|40
Motion floodlight|感应灯|Graphite|Aluminum|each|20 W;40 W|11,18|50
In-ground light|地埋灯|Brushed|Stainless steel|each|3 in;5 in|6,10|100
#Electrical|Power controls|Electrical|Check US service, enclosure and device compatibility
Rotary dimmer|调光器|White|Polycarbonate|each|Single pole;Three-way|4,6|80
Metal device box|金属底盒|Zinc|Steel|each|1 gang;2 gang|0.85,1.25|200
Two-pole breaker|断路器|Black|Molded case|each|20 A;30 A|7,8|120
Distribution panel|配电箱|Gray|Steel|each|12 spaces;24 spaces|32,57|25
Outlet weather cover|插座防雨罩|Clear|Polycarbonate|each|1 gang;2 gang|2.7,4.2|100
#Electrical|Data & controls|Electrical|Confirm interface, wiring and required approvals
Data keystone|网线模块|White|Copper and ABS|each|Cat 6;Cat 6A|0.9,1.5|200
Network cable|网络跳线|Blue|Copper and PVC|piece|10 ft;25 ft|2.2,4.5|150
Smoke alarm|烟感报警器|White|Polymer|each|Battery;Hardwired|6,10|120
Wall thermostat|温控器|White|LCD and ABS|each|Single stage;Two stage|11,18|60
Wired doorbell|门铃|White|ABS|set|One button;Two buttons|5,8|70
#Lighting & air|Ductwork|Air|Verify duct connection, airflow and service clearance
Duct elbow|风管弯头|Silver|Galvanized steel|each|4 in;6 in|2,3|80
Insulated flex duct|保温风管|Silver|Foil and fiber|length|6 in × 25 ft;8 in × 25 ft|15,21|40
Eggcrate diffuser|方形风口|White|Aluminum|each|12 × 12 in;24 × 24 in|5,9|100
Pleated air filter|空调滤芯|White|Fiber and board|each|16 × 20 × 1 in;20 × 25 × 1 in|2.5,3.9|120
Round damper|风阀|Zinc|Steel|each|6 in;8 in|5,8|80
#Plumbing|Water service|Water|Verify connection, service conditions and documentation
Braided supply line|进水软管|Silver|Stainless braid|each|16 in;24 in|1.1,1.5|200
Angle stop|角阀|Chrome|Brass|each|1/2 × 3/8 in;1/2 × 1/2 in|1.8,2|150
Filter housing|滤瓶|White|Polypropylene|each|10 in;20 in|6,11|60
Sump pump|集水泵|Black|Cast iron|each|1/3 hp;1/2 hp|36,52|25
Pressure regulator|减压阀|Brass|Brass body|each|3/4 in;1 in|13,18|40
#Plumbing|Pipe fittings|Water|Match nominal pipe size, material and joint type
Cushioned pipe clamp|管夹|Black|Rubber and steel|pack|10 × 1 in;10 × 2 in|1.8,2.6|150
PVC union|活接头|White|PVC|each|1 in;2 in|0.8,1.5|250
Threaded coupling|螺纹接头|Red|Brass|each|1/2 in;3/4 in|1.2,1.6|180
Hose clamp|喉箍|Silver|Stainless steel|pack|10 × 1 in;10 × 2 in|1.2,2|120
Thread seal tape|生料带|White|PTFE|roll|1/2 in × 260 in;3/4 in × 520 in|0.26,0.48|500`;
const factoryPairs={
 Stonework:['Ridgeway Stone','North Arch Tile'],Lumber:['Songhua Materials','Everpine Products'],Joinery:['Loft Joinery','Cedarline Studio'],Envelope:['Atlas Exterior','Shoreline Systems'],Glazing:['Parkland Windows','Summit Openings'],Ceramics:['Mere Ceramics','Riverbend Porcelain'],Water:['Delta Basin Works','Northspring Fixtures'],Fittings:['Lion Rock Hardware','Westlake Fittings'],Lighting:['Luma Lighting','Amberfield Electric'],Air:['NeatAir Systems','Maple Climate'],Electrical:['Linkline Electric','Harbor Circuits'],Tools:['Arbor Industrial','Redwood Tools'],Safety:['Eastfield Safety','Peak Workwear']};
const addRange=(groups,products,factories)=>{
 let index=0,group,cat,makers,trade,detail;
 for(const raw of data.trim().split('\n')){
  if(raw.startsWith('#')){
   [group,cat,trade,detail]=raw.slice(1).split('|');(groups[group]??=[]).push(cat);
   makers=factoryPairs[trade].map((name,k)=>{
    const id='NX'+String(Object.keys(factoryPairs).indexOf(trade)+1).padStart(2,'0')+(k?'B':'A');
    let f=factories.find(x=>x.id===id);
    if(!f){f={id,name,cats:[],initial:name[0],city:['Shenyang','Dalian','Changchun','Harbin','Yingkou','Anshan'][(index+k)%6],proof:'DEMO-'+id,process:trade+' · '+(k?'Assembly & finishing':'Manufacturing'),approved:true};factories.push(f)}
    f.cats.push(cat);return id
   });continue
  }
  const [name,zh,finish,material,unit,sizes,prices,moq]=raw.split('|');
  const specs=sizes.split(';');
  for(let k=0;k<2;k++){
   const sku='R'+String(index+1+200*k).padStart(3,'0');
   products.push({sku,name,cat,finish,material,spec:specs[k],us:'US order unit · '+unit,unit,price:Number(prices.split(',')[k]),moq:Number(moq),factory:makers[k],detail,zh,idx:products.length,group,design:index,variant:k})
  }
  index++
 }
 if(index!==200)throw Error('Catalog data incomplete')
};
if(typeof module==='object'&&module.exports)module.exports=addRange;else scope.addForgeRange=addRange;
})(globalThis);
