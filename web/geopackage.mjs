import init from "./node_modules/sql.js/dist/sql-wasm-inline.js";

function geometry(g,b){
 const point=g.type==="Point",coords=g.coordinates;
 const size=point?21:9+coords.reduce((n,p)=>n+9+p.reduce((s,r)=>s+4+16*r.length,0),0);
 const bytes=new Uint8Array(8+size),v=new DataView(bytes.buffer);
 bytes.set([71,80,0,1]);let i=4;
 function int(x){v.setUint32(i,x,true);i+=4}
 function xy([x,y]){
   b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);
   v.setFloat64(i,x,true);v.setFloat64(i+8,y,true);i+=16;
 }
 function head(type){bytes[i++]=1;int(type)}
 int(4326);head(point?1:6);
 if(point)xy(coords);
 else{
   int(coords.length);
   for(const poly of coords){
     head(3);int(poly.length);
     for(const ring of poly){int(ring.length);ring.forEach(xy)}
   }
 }
 return bytes;
}
export async function gpkg(panels,whole,renderer){
 const SQL=await init(),db=new SQL.Database();
 try{
 db.run(`PRAGMA application_id=1196444487; PRAGMA user_version=10300;
 CREATE TABLE gpkg_spatial_ref_sys(srs_name TEXT NOT NULL,srs_id INTEGER NOT NULL PRIMARY KEY,organization TEXT NOT NULL,organization_coordsys_id INTEGER NOT NULL,definition TEXT NOT NULL,description TEXT);
 INSERT INTO gpkg_spatial_ref_sys VALUES ('Undefined Cartesian',-1,'NONE',-1,'undefined',NULL),('Undefined geographic',0,'NONE',0,'undefined',NULL),('WGS 84',4326,'EPSG',4326,'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433],AUTHORITY["EPSG","4326"]]',NULL);
 CREATE TABLE gpkg_contents(table_name TEXT NOT NULL PRIMARY KEY,data_type TEXT NOT NULL,identifier TEXT UNIQUE,description TEXT DEFAULT '',last_change DATETIME NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),min_x DOUBLE,min_y DOUBLE,max_x DOUBLE,max_y DOUBLE,srs_id INTEGER REFERENCES gpkg_spatial_ref_sys(srs_id));
 CREATE TABLE gpkg_geometry_columns(table_name TEXT NOT NULL REFERENCES gpkg_contents(table_name),column_name TEXT NOT NULL,geometry_type_name TEXT NOT NULL,srs_id INTEGER NOT NULL REFERENCES gpkg_spatial_ref_sys(srs_id),z TINYINT NOT NULL,m TINYINT NOT NULL,PRIMARY KEY(table_name,column_name),UNIQUE(table_name));
 CREATE TABLE layer_styles(id INTEGER PRIMARY KEY AUTOINCREMENT,f_table_catalog TEXT,f_table_schema TEXT,f_table_name TEXT,f_geometry_column TEXT,styleName TEXT,styleQML TEXT,styleSLD TEXT,useAsDefault BOOLEAN,description TEXT,owner TEXT,ui TEXT,update_time DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
 INSERT INTO gpkg_contents(table_name,data_type,identifier) VALUES ('layer_styles','attributes','layer_styles');
 BEGIN;`);
 for(const p of panels){
   const suffix=p.name[0]+"_"+String(p.data.year).replace("-","BCE");
   if(whole){
     const raw="atlas_"+suffix;
     db.run(`CREATE TABLE ${raw}(fid INTEGER PRIMARY KEY,record TEXT,atlas_json TEXT);
       INSERT INTO gpkg_contents(table_name,data_type,identifier,description) VALUES('${raw}','attributes','${raw}','Atlas rings before GIS normalization. Not original publication geometry.');`);
     for(const r of p.data.rows)db.run("INSERT INTO "+raw+"(record,atlas_json) VALUES(?,?)",[r.record,JSON.stringify(r)]);
   }
   for(const [prefix,fs] of [["polities",p.areas],["centres",p.cities]]){
     if(!fs.length)continue;
     const table=prefix+"_"+suffix,fields=Object.keys(fs[0].properties),b=[Infinity,Infinity,-Infinity,-Infinity];
     const columns=fields.map(k=>'"'+k+'" '+(["major","year","model_year","valid_from","valid_to"].includes(k)?"INTEGER":"TEXT"));
     db.run("INSERT INTO layer_styles(f_table_catalog,f_table_schema,f_table_name,f_geometry_column,styleName,styleQML,useAsDefault) VALUES('','',?,'geom','Atlas',?,1)",[table,'<qgis version="3.34.0" styleCategories="Symbology">'+renderer(prefix,fs)+'</qgis>']);
     const type=fs[0].geometry.type.toUpperCase();
     db.run(`CREATE TABLE ${table}(fid INTEGER PRIMARY KEY,geom ${type},${columns.join(",")})`);
     const stmt=db.prepare("INSERT INTO "+table+" VALUES(NULL,?"+",?".repeat(fields.length)+")");
     for(const f of fs)stmt.run([geometry(f.geometry,b),...fields.map(k=>f.properties[k]??null)]);
     stmt.free();
     db.run("INSERT INTO gpkg_contents(table_name,data_type,identifier,description,min_x,min_y,max_x,max_y,srs_id) VALUES(?,'features',?,?,?,?,?,?,4326)",[table,table,whole?"Atlas extent":"Print extent",...b]);
     db.run("INSERT INTO gpkg_geometry_columns VALUES(?,'geom',?,4326,0,0)",[table,type]);
   }
 }
 db.run("COMMIT");
 return new Blob([db.export()],{type:"application/geopackage+sqlite3"});
 }finally{db.close()}
}
