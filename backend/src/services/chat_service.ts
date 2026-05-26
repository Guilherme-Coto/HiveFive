import { Chat } from '../../mongose/chat.js'

//Serviço que cria uma mensagem no chat
export const createMessageInChat = async(evento_id: number, utilizadorId: number, utilizador: string,mensagem: string) => {
     await Chat.findOneAndUpdate(
        { evento_id: evento_id },
        {
        $push: { "metadata.mensagens": {
            id: utilizadorId,
            nome: utilizador, //caso o nome mude, tem o id para ver quem o utilizador é
            mensagem: mensagem,
            data_envio: new Date(),
        }}
        }
     )
}

//Serviço que retorna todas as mensagens do chat dum evento
export const getMessagesInChat = async(evento_id: number) => {
    const chats = await Chat.find({evento_id: evento_id});
    return chats.map(c => c.metadata);
}