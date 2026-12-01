const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');
const router = require('../routes/projetoFinalRoutes');
const existing = require('./projetoFinalRotas.json');
const schema = (properties, required=[]) => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
const str = { type: 'string' };
const body = (s, type='application/json') => ({ required: true, content: { [type]: { schema: s } } });
const response = (description) => ({ description });
const protectedRoute = [{ bearerAuth: [] }];
const paths = {};
function add(path, method, summary, tag, secure, requestBody, extra={}) {
  const parameters = [...path.matchAll(/\{([^}]+)\}/g)].map(m => ({ in: 'path', name: m[1], required: true, schema: m[1]==='id' ? { type:'integer' } : str }));
  paths[path] ||= {};
  paths[path][method] = { summary, tags:[tag], security: secure ? protectedRoute : [], ...(parameters.length ? { parameters } : {}), ...(requestBody ? { requestBody } : {}), responses: { [method==='post' && tag !== 'Autenticacao' ? '201' : '200']: response('Sucesso'), '400': response('Requisicao invalida'), ...(secure ? { '401': response('Token ausente ou invalido'), '403': response('Acesso negado') } : {}), ...(parameters.length ? { '404':response('Registro nao encontrado') } : {}), '500':response('Erro interno'), ...extra } };
}
const userFields = schema({ nome:str, email:{type:'string',format:'email'}, senha:{type:'string',format:'password'} });
for (const r of existing) {
  const tag = r.path.includes('cotac') ? 'Cotacoes' : r.path.includes('usuario') ? 'Usuarios' : r.path.includes('login') ? 'Autenticacao' : 'Outras rotas';
  const login = r.path.endsWith('/login');
  const req = login ? body(schema({email:str,senha:{type:'string',format:'password'}},['email','senha'])) : tag==='Usuarios' && ['put','post','patch'].includes(r.method) && !r.path.endsWith('/foto') ? body(userFields) : undefined;
  add(r.path,r.method,r.method.toUpperCase()+' '+r.path,tag,r.secure,req);
}
const base = '/projeto-final';
add(base+'/auth/login','post','Login com email e senha','Autenticacao',false,body(schema({email:str,senha:{type:'string',format:'password'}},['email','senha'])),{'401':response('Credenciais invalidas')});
add(base+'/auth/google','post','Login com credencial Google verificada','Autenticacao',false,body(schema({credential:str},['credential'])),{'401':response('Credencial invalida'),'409':response('Conta local existente; vincule apos login')});
add(base+'/auth/google/vincular','post','Vincular Google a conta autenticada','Autenticacao',true,body(schema({credential:str},['credential'])),{'409':response('Conta ja vinculada')});
add(base+'/perfil','get','Consultar perfil atual','Perfil',true);
add(base+'/perfil/foto','put','Enviar foto JPG, PNG, WEBP ou GIF ate 5 MB','Perfil',true,body(schema({foto:{type:'string',format:'binary'}},['foto']),'multipart/form-data'),{'413':response('Arquivo grande demais'),'415':response('Formato invalido'),'503':response('S3 nao configurado')});
add(base+'/perfil/foto','delete','Remover foto do perfil','Perfil',true,undefined,{'503':response('S3 nao configurado')});
const spec = swaggerJSDoc({ definition: { openapi:'3.0.0', info:{ title:'WEB III - API de Usuarios e Cotacoes', version:'1.0.0', description:'Projeto final: autenticacao JWT, Google, cotacoes externas e perfil com armazenamento S3.' }, servers:[{url:'/'}], components:{securitySchemes:{bearerAuth:{type:'http',scheme:'bearer',bearerFormat:'JWT'}}}, paths }, apis:[] });
function install(app) {
  app.use('/projeto-final', router);
  app.get('/docs-json', (req,res) => res.json(spec));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
}
module.exports = { install };
